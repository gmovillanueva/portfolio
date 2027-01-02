import { createServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { email } from "./content";
import { draftSchema, messageLimit, subjectLimit } from "./mail";
import { useWorkspace } from "./store";
import { WindowPanel } from "./WindowPanel";

const enabled = createServerFn({ method: "GET" }).handler(async () => {
  const { mailEnabled } = await import("./mail.server");
  return mailEnabled();
});
const submitMail = createServerFn({ method: "POST" })
  .validator(draftSchema)
  .handler(async ({ data }) => {
    const { sendMail } = await import("./mail.server");
    return sendMail(data);
  });
const feedback = {
  idle: "",
  sending: "Sending…",
  accepted: "Message accepted for delivery. Thanks for writing!",
  limited:
    "Too many messages. Try again in a few minutes or use your email app.",
  invalid: "Check your reply address and add a message.",
  unavailable: "Direct sending is offline. Open your draft in your email app.",
  unknown: "I couldn’t confirm the send. Your draft is still here.",
};

export function Contact() {
  return (
    <section tabIndex={-1} id="contact">
      <h2>
        <em>04.</em> Get in touch
      </h2>
      <p>Have a project in mind or a favorite Linux distro to defend?</p>
      <WindowPanel name="mail" title="willos / mail" className="mailbox">
        <Composer />
      </WindowPanel>
    </section>
  );
}

export function MailDialog({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="shell-mail"
      onClose={close}
      aria-labelledby="mail-title"
    >
      <div className="shell-mail-head">
        <h2 id="mail-title">willos / mail</h2>
        <button onClick={() => dialog.current?.close()}>Close ×</button>
      </div>
      <Composer />
    </dialog>
  );
}

function Composer() {
  const subject = useWorkspace((s) => s.subject);
  const message = useWorkspace((s) => s.message);
  const reply = useWorkspace((s) => s.reply);
  const status = useWorkspace((s) => s.mailStatus);
  const busy = status === "sending";
  const invalid = status === "invalid";
  const [canSend, setCanSend] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const trap = useRef<HTMLInputElement>(null);
  useEffect(() => {
    void enabled()
      .then(setCanSend)
      .catch(() => setCanSend(false));
  }, []);
  const params = new URLSearchParams();
  if (subject.trim()) params.set("subject", subject.trim());
  if (message) params.set("body", message.replace(/\r?\n/g, "\r\n"));
  const mail =
    "mailto:" +
    email +
    (params.size ? "?" + params.toString().replaceAll("+", "%20") : "");
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(label + " copied.");
    } catch {
      setCopyStatus("Select the text to copy it manually.");
    }
  }
  function update(field: "message" | "subject" | "reply", value: string) {
    useWorkspace.setState({ [field]: value, mailStatus: "idle" });
    setCopyStatus("");
  }
  async function send() {
    if (!canSend || useWorkspace.getState().mailStatus === "sending") return;
    const parsed = draftSchema.safeParse({
      subject,
      message,
      reply,
      website: trap.current?.value ?? "",
    });
    if (!parsed.success) {
      useWorkspace.setState({ mailStatus: "invalid" });
      document
        .getElementById(
          parsed.error.issues.some((i) => i.path[0] === "reply")
            ? "reply"
            : "message",
        )
        ?.focus();
      return;
    }
    useWorkspace.setState({ mailStatus: "sending" });
    const result = await submitMail({ data: parsed.data }).catch(
      () => "unknown" as const,
    );
    useWorkspace.setState(
      result === "accepted"
        ? { mailStatus: result, reply: "", subject: "", message: "" }
        : { mailStatus: result },
    );
  }
  return (
    <div className="mail-body">
      <div className="mail-row">
        <a href={"mailto:" + email}>{email}</a>
        <button onClick={() => copy(email, "Email")}>Copy email</button>
        <span role="status">{copyStatus}</span>
      </div>
      <form
        className="compose"
        aria-label="Write to Will"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label htmlFor="subject">Subject (optional)</label>
        <div className="mail-row mail-prompt">
          <em aria-hidden="true">❯</em>
          <input
            id="subject"
            maxLength={subjectLimit}
            placeholder="Hear me out about Arch Linux…"
            value={subject}
            disabled={busy}
            onChange={(e) => update("subject", e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                e.preventDefault();
                if (canSend) document.getElementById("message")?.focus();
                else window.location.href = mail;
              }
            }}
          />
        </div>
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          aria-invalid={invalid && !message.trim()}
          aria-describedby={invalid ? "mail-feedback" : undefined}
          rows={4}
          maxLength={messageLimit}
          placeholder="What’s on your mind?"
          value={message}
          disabled={busy}
          required={canSend}
          onChange={(e) => update("message", e.target.value)}
        />
        <div className="mail-count">
          <small>
            {message.length} / {messageLimit}
          </small>
          <button
            type="button"
            disabled={!message}
            onClick={() => copy(message, "Message")}
          >
            Copy message
          </button>
        </div>
        {canSend && (
          <>
            <label htmlFor="reply">Your email for a reply</label>
            <input
              id="reply"
              aria-invalid={
                invalid && !draftSchema.shape.reply.safeParse(reply).success
              }
              aria-describedby={invalid ? "mail-feedback" : undefined}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              maxLength={254}
              value={reply}
              disabled={busy}
              onChange={(e) => update("reply", e.target.value)}
            />
            <label hidden aria-hidden="true" className="mail-trap">
              Website
              <input
                ref={trap}
                name="website"
                tabIndex={-1}
                autoComplete="off"
              />
            </label>
          </>
        )}
        <p className="mail-note">
          {canSend
            ? "Send via Resend or use your own email app."
            : "Your email app opens the draft. You choose when to send."}
        </p>
        <div className="mail-row">
          {canSend && (
            <button type="submit" className="primary" disabled={busy}>
              {busy ? "Sending…" : "Send message ↗"}
            </button>
          )}
          <a className={canSend ? "" : "primary"} href={mail}>
            Open email draft ↗
          </a>
          <Link to="/resume">View résumé →</Link>
        </div>
        <div id="mail-feedback" className="mail-feedback" role="status">
          {feedback[status]}
        </div>
      </form>
    </div>
  );
}
