export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer"
    };
    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), { status, headers: cors });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    if (url.pathname === "/health" && request.method === "GET") {
      return json({
        service: "NEXORA Core API",
        status: "online",
        infrastructure: "Cloudflare Workers",
        database: "D1 connected",
        config: "Workers KV connected",
        version: "0.3.0"
      });
    }

    if (url.pathname === "/api/status" && request.method === "GET") {
      try {
        const db = await env.NEXORA_DB.prepare(
          "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
        ).all();
        return json({
          status: "ready",
          tables: (db.results || []).map(x => x.name),
          configStore: "connected",
          timestamp: new Date().toISOString()
        });
      } catch {
        return json({ status: "degraded", error: "Database health check failed" }, 503);
      }
    }

    if (url.pathname.startsWith("/api/sync/")) {
      if (!env.NEXORA_SYNC_TOKEN) return json({ error: "Sync authentication is not configured." }, 503);
      if (request.headers.get("Authorization") !== "Bearer " + env.NEXORA_SYNC_TOKEN) {
        return json({ error: "Unauthorized" }, 401);
      }
      if (request.method !== "POST") return json({ error: "POST required" }, 405);

      let b;
      try { b = await request.json(); }
      catch { return json({ error: "Valid JSON required" }, 400); }

      const s = (v, n = 10000) => String(v ?? "").slice(0, n);
      const id = s(b.id, 128);
      if (!id) return json({ error: "Stable record id required" }, 400);

      const rawLeadId = s(b.leadId, 128);
      let leadId = null;
      if (rawLeadId) {
        const lead = await env.NEXORA_DB.prepare("SELECT id FROM leads WHERE id=?").bind(rawLeadId).first();
        leadId = lead?.id ?? null;
      }

      try {
        if (url.pathname === "/api/sync/tasks") {
          await env.NEXORA_DB.prepare(`
            INSERT INTO tasks (id,division,task,status,approval_required,execution_state,result,source,updated_at)
            VALUES (?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
            ON CONFLICT(id) DO UPDATE SET division=excluded.division,task=excluded.task,status=excluded.status,
            approval_required=excluded.approval_required,execution_state=excluded.execution_state,
            result=excluded.result,source=excluded.source,updated_at=CURRENT_TIMESTAMP
          `).bind(
            id, s(b.division, 200) || "General Operations", s(b.task, 5000),
            s(b.status, 100) || "Queued", b.approvalRequired ? 1 : 0,
            s(b.executionState, 120), s(b.result, 3000), s(b.source, 200) || "Activepieces"
          ).run();
          return json({ ok: true, entity: "task", id });
        }

        if (url.pathname === "/api/sync/leads") {
          await env.NEXORA_DB.prepare(`
            INSERT INTO leads (id,company,contact_name,role,email,website,country,source,service_needed,brief,budget,
            payment_route,kyc_status,stage,next_action,next_follow_up,owner_approval,notes,updated_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
            ON CONFLICT(id) DO UPDATE SET company=excluded.company,contact_name=excluded.contact_name,role=excluded.role,
            email=excluded.email,website=excluded.website,country=excluded.country,source=excluded.source,
            service_needed=excluded.service_needed,brief=excluded.brief,budget=excluded.budget,
            payment_route=excluded.payment_route,kyc_status=excluded.kyc_status,stage=excluded.stage,
            next_action=excluded.next_action,next_follow_up=excluded.next_follow_up,
            owner_approval=excluded.owner_approval,notes=excluded.notes,updated_at=CURRENT_TIMESTAMP
          `).bind(
            id, s(b.company, 300), s(b.contactName, 200), s(b.role, 200), s(b.email, 320),
            s(b.website, 1000), s(b.country, 120), s(b.source, 200), s(b.serviceNeeded, 500),
            s(b.brief, 5000), s(b.budget, 300), s(b.paymentRoute, 300),
            s(b.kycStatus, 120) || "Unclear - hold", s(b.stage, 100) || "New",
            s(b.nextAction, 1000), s(b.nextFollowUp, 100), s(b.ownerApproval, 100) || "Required",
            s(b.notes, 3000)
          ).run();
          return json({ ok: true, entity: "lead", id });
        }

        if (url.pathname === "/api/sync/approvals") {
          await env.NEXORA_DB.prepare(`
            INSERT INTO approvals (id,lead_id,company,approval_type,draft_or_deliverable,risk_notes,decision,
            decision_notes,decision_due_at,decision_at)
            VALUES (?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)
            ON CONFLICT(id) DO UPDATE SET lead_id=excluded.lead_id,company=excluded.company,
            approval_type=excluded.approval_type,draft_or_deliverable=excluded.draft_or_deliverable,
            risk_notes=excluded.risk_notes,decision=excluded.decision,decision_notes=excluded.decision_notes,
            decision_due_at=excluded.decision_due_at,decision_at=CURRENT_TIMESTAMP
          `).bind(
            id, leadId, s(b.company, 300), s(b.approvalType, 200), s(b.draftOrDeliverable, 10000),
            s(b.riskNotes, 3000), s(b.decision, 100) || "Pending", s(b.decisionNotes, 3000),
            s(b.decisionDueAt, 100)
          ).run();
          return json({ ok: true, entity: "approval", id });
        }

        if (url.pathname === "/api/sync/deliverables") {
          const pid = s(b.projectId, 128);
          if (!pid) return json({ error: "projectId required" }, 400);

          await env.NEXORA_DB.prepare(`
            INSERT INTO projects (id,lead_id,name,client_brief,scope,status)
            VALUES (?,?,?,?,?,?)
            ON CONFLICT(id) DO UPDATE SET lead_id=excluded.lead_id,name=excluded.name,
            client_brief=excluded.client_brief,scope=excluded.scope,status=excluded.status,
            updated_at=CURRENT_TIMESTAMP
          `).bind(
            pid, leadId, s(b.project, 300), s(b.clientBrief, 5000),
            s(b.scope, 5000), s(b.projectStatus, 100) || "Planning"
          ).run();

          await env.NEXORA_DB.prepare(`
            INSERT INTO deliverables (id,project_id,version,deliverable_url,repository_url,build_test_evidence,
            security_privacy_checks,qa_status,qa_report,final_decision)
            VALUES (?,?,?,?,?,?,?,?,?,?)
            ON CONFLICT(id) DO UPDATE SET project_id=excluded.project_id,version=excluded.version,
            deliverable_url=excluded.deliverable_url,repository_url=excluded.repository_url,
            build_test_evidence=excluded.build_test_evidence,security_privacy_checks=excluded.security_privacy_checks,
            qa_status=excluded.qa_status,qa_report=excluded.qa_report,final_decision=excluded.final_decision
          `).bind(
            id, pid, Number(b.version) || 1, s(b.deliverableUrl, 2000), s(b.repositoryUrl, 2000),
            s(b.testEvidence, 10000), s(b.securityChecks, 5000),
            s(b.qaStatus, 100) || "Not reviewed", s(b.qaReport, 10000),
            s(b.finalDecision, 100) || "Pending"
          ).run();
          return json({ ok: true, entity: "deliverable", id, projectId: pid });
        }

        return json({ error: "Unknown sync resource" }, 404);
      } catch (e) {
        return json({ error: "Database write failed", detail: String(e).slice(0, 500) }, 500);
      }
    }

    return json({ service: "NEXORA Core API", status: "online", docs: ["/health", "/api/status"] });
  }
};
