"use client";
import Link from "next/link";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { LEGAL_ENTITY } from "@/lib/legal";

const AT_A_GLANCE = [
  { what: "Account details (name, email, optional phone)", where: "Google Firebase", who: "You; Care4Me only when needed for support or security", ai: "Never" },
  { what: "Health profile (age, gender, blood group, region, pregnancy, conditions, allergies, medications, surgeries)", where: "Google Firebase", who: "You; Care4Me only when needed for support or security", ai: "Clinical fields only, with each message. Never past surgeries." },
  { what: "Symptom conversations and triage results", where: "Google Firebase", who: "You; Care4Me only when needed for support or security", ai: "Yes: the current message and earlier messages in the same chat" },
  { what: "Location", where: "Not stored. Used only inside your browser", who: "No one", ai: "Never" },
  { what: "Voice recordings", where: "Not collected", who: "No one", ai: "Never" },
];

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    content: (
      <>
        <p>
          Care4Me is operated by <strong>{LEGAL_ENTITY.name}</strong>, {LEGAL_ENTITY.address} (&quot;Care4Me&quot;, &quot;we&quot;, &quot;us&quot;).
          We are the <strong>data controller</strong> for the personal data described in this policy, as defined by the{" "}
          <strong>Nigeria Data Protection Act 2023 (NDPA)</strong>.
        </p>
        <p>
          Our Data Protection Officer is {LEGAL_ENTITY.dpoName}. You can reach them at{" "}
          <a href={`mailto:${LEGAL_ENTITY.privacyEmail}`}>{LEGAL_ENTITY.privacyEmail}</a>.
        </p>
      </>
    ),
  },
  {
    id: "at-a-glance",
    title: "At a glance",
    content: (
      <>
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="min-w-[560px]">
            <thead>
              <tr><th>Data</th><th>Where it&apos;s stored</th><th>Who can see it</th><th>Sent to AI provider?</th></tr>
            </thead>
            <tbody>
              {AT_A_GLANCE.map(r => (
                <tr key={r.what}><td className="text-clay/85">{r.what}</td><td>{r.where}</td><td>{r.who}</td><td>{r.ai}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>We do not sell your data. We do not use advertising or analytics trackers, and we do not share your health information with employers, insurers or advertisers.</p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    content: (
      <>
        <p><strong>Information you give us</strong></p>
        <ul>
          <li><strong>Account details:</strong> your name, email address and (optionally) phone number. If you sign in with Google, we receive your Google name, email and profile photo.</li>
          <li><strong>Health profile (optional):</strong> age, gender, blood group, geopolitical zone, pregnancy status, chronic conditions, allergies, current medications and past surgeries. You choose what to fill in.</li>
          <li><strong>Symptom conversations:</strong> what you type into the chat, and the triage guidance Care4Me returns, including the urgency level.</li>
          <li><strong>Health-tip activity:</strong> which tips you have marked as read.</li>
          <li><strong>Consent record:</strong> the date you accepted this policy and which version you accepted.</li>
        </ul>
        <p><strong>Information we do not collect</strong></p>
        <ul>
          <li><strong>Voice recordings.</strong> Care4Me does not record, store or transmit audio. If we add voice input in future, we will update this policy and ask for your consent before it is used.</li>
          <li><strong>Your location.</strong> When you ask for nearby facilities, your browser asks your permission and gives your position to the Care4Me page. The distance calculation happens <strong>entirely on your device</strong>. Your coordinates are never sent to our servers, never stored, and never shared with AI providers.</li>
          <li><strong>Contacts, photos or files</strong> on your device.</li>
        </ul>
        <p><strong>Technical data</strong></p>
        <p>
          Like any website, our hosting provider (Vercel), authentication provider (Google Firebase) and font providers (Google Fonts and Fontshare)
          automatically receive technical information such as your IP address, browser type and request times. This is used to deliver the
          service and protect it from abuse. We do not use it to build a profile of you.
        </p>
      </>
    ),
  },
  {
    id: "why",
    title: "Why we use it, and our legal basis",
    content: (
      <>
        <p>
          Health information is <strong>sensitive personal data</strong> under the NDPA. We process it only on the basis of your{" "}
          <strong>explicit consent</strong>, which you give when you create an account, or before you first use the app if you signed in with Google.
        </p>
        <p>We use your data only to:</p>
        <ul>
          <li>assess your symptoms and suggest an urgency level and next steps;</li>
          <li>tailor that guidance to your health profile (for example, flagging medicines that may not suit pregnancy);</li>
          <li>keep your conversation history so you can refer back to it;</li>
          <li>personalise health tips;</li>
          <li>keep your account secure and meet our legal obligations.</li>
        </ul>
        <p>We do not use your health data for marketing, and we do not make decisions about you that have legal or similarly significant effects. Care4Me&apos;s triage is guidance only, and you decide what to do with it.</p>
      </>
    ),
  },
  {
    id: "ai-providers",
    title: "Sharing with AI providers",
    content: (
      <>
        <p>
          To produce triage guidance, Care4Me sends your message to a third-party large language model through our server. We work with{" "}
          <strong>Anthropic</strong> (Claude), <strong>Google</strong> (Gemini) and <strong>OpenAI</strong> (GPT). <strong>Each message is handled by one provider only.</strong>{" "}
          We try them in a fixed order and move to the next only if one is unavailable.
        </p>
        <p><strong>What is sent:</strong></p>
        <ul>
          <li>your current message, and earlier messages from the same conversation, so the assessment has context;</li>
          <li>the clinical fields of your health profile: age, gender, blood group, region, pregnancy status, conditions, allergies and medications.</li>
        </ul>
        <p><strong>What is never sent:</strong> your name, email address, phone number, account ID, past surgeries, location or any other conversation.</p>
        <p><strong>Under what terms:</strong></p>
        <ul>
          <li>We use each provider&apos;s <strong>paid, commercial API</strong>, not their consumer chat apps. Under those terms, providers act as our data processors or service providers and <strong>do not use API data to train their models</strong>.</li>
          <li>Providers may keep request data for a limited period, typically up to 30 days, solely to detect abuse and keep their service secure, and then delete it.</li>
          <li>Each provider is bound by its data-processing terms to keep the data confidential and secure.</li>
          <li>Emergency keywords (such as &quot;chest pain&quot; or &quot;not breathing&quot;) are detected on your device first. When they match, we show emergency guidance immediately <strong>without contacting any AI provider</strong>.</li>
        </ul>
        <p>
          Provider terms: <a href="https://www.anthropic.com/legal/commercial-terms" target="_blank" rel="noreferrer">Anthropic</a>,{" "}
          <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noreferrer">Google Gemini API</a>,{" "}
          <a href="https://openai.com/policies/business-terms" target="_blank" rel="noreferrer">OpenAI</a>.
        </p>
      </>
    ),
  },
  {
    id: "storage",
    title: "Where your data is stored and who can access it",
    content: (
      <>
        <p>
          Your account, profile and conversations are stored in <strong>Google Firebase</strong> (Firebase Authentication and Cloud Firestore),
          which runs in Google Cloud data centres. Data is <strong>encrypted in transit</strong> (TLS) and <strong>encrypted at rest</strong> (AES-256, managed by Google).
        </p>
        <p><strong>Who can access it:</strong></p>
        <ul>
          <li><strong>You.</strong> Database security rules allow a signed-in user to read and write only their own profile and conversations. Other users cannot see your data.</li>
          <li><strong>Care4Me staff:</strong> only a small number of authorised team members, only when necessary (for example, to investigate a security incident or a support request you raise), and under a duty of confidentiality.</li>
          <li><strong>Our processors:</strong> Google (hosting and database), Vercel (web hosting) and the AI providers described above. Each may process data only on our instructions.</li>
          <li><strong>Authorities:</strong> only where Nigerian law requires it, such as a valid court order. We will tell you unless the law forbids it.</li>
        </ul>
      </>
    ),
  },
  {
    id: "transfers",
    title: "Transfers outside Nigeria",
    content: (
      <p>
        Our database, hosting and AI providers operate servers outside Nigeria, mainly in the United States and the European Union. We transfer data
        abroad on the basis of your <strong>explicit consent</strong>, after telling you about the transfer, and under the providers&apos; contractual data-protection
        commitments, as permitted by the NDPA&apos;s rules on cross-border transfers. We send only the minimum needed: AI providers never receive information that directly identifies you.
      </p>
    ),
  },
  {
    id: "consent",
    title: "Your consent and how to withdraw it",
    content: (
      <>
        <p>
          We ask for consent with a checkbox <strong>before</strong> any health data is collected: on the sign-up form, or on a consent screen before
          first use if you sign in with Google. You cannot use the app without consenting. We record the date and the version of this policy you accepted.
          If we make a material change, we ask you again.
        </p>
        <p>
          You can withdraw consent at any time by deleting your account (see below). Withdrawing does not affect processing that already happened lawfully.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights and how to use them",
    content: (
      <>
        <p>Under the NDPA you have the right to:</p>
        <ul>
          <li><strong>Access</strong> your data and receive a copy. Use <strong>Profile → Your data → Download my data</strong> for an instant copy in a machine-readable (JSON) format.</li>
          <li><strong>Correct</strong> it. Edit your health profile at any time.</li>
          <li><strong>Delete</strong> it. Use <strong>Profile → Your data → Delete my account</strong>. This permanently removes your profile, every conversation and message, and your login, straight away.</li>
          <li><strong>Data portability:</strong> the downloaded file can be given to another service.</li>
          <li><strong>Object to or restrict</strong> processing, and <strong>withdraw consent</strong>.</li>
          <li><strong>Complain</strong> to the <a href="https://ndpc.gov.ng" target="_blank" rel="noreferrer">Nigeria Data Protection Commission (NDPC)</a>.</li>
        </ul>
        <p>
          For anything you can&apos;t do in the app, email <a href={`mailto:${LEGAL_ENTITY.privacyEmail}`}>{LEGAL_ENTITY.privacyEmail}</a>.
          We will respond within 30 days.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    content: (
      <ul>
        <li><strong>Account, profile and conversations:</strong> until you delete them. Deleting your account removes them from our database immediately.</li>
        <li><strong>AI providers:</strong> as described above, typically no more than 30 days, for abuse monitoring only.</li>
        <li><strong>Technical logs</strong> held by our hosting providers are kept for a short period under their own retention schedules.</li>
      </ul>
    ),
  },
  {
    id: "security",
    title: "Security and data breaches",
    content: (
      <p>
        We protect your data with encryption in transit and at rest, per-user database access rules, AI provider keys that stay on our server and
        never reach your browser, and minimal data sharing. No system is perfectly secure. If a personal data breach is likely to put your rights at risk,
        we will notify the NDPC within 72 hours of becoming aware of it and tell affected users without undue delay.
      </p>
    ),
  },
  {
    id: "browser-storage",
    title: "Cookies and browser storage",
    content: (
      <p>
        We use only what is strictly necessary to keep you signed in (Firebase Authentication stores a session token in your browser). We do not store
        health information in your browser&apos;s local storage, and we use no advertising or tracking cookies.
      </p>
    ),
  },
  {
    id: "children",
    title: "Children",
    content: (
      <p>
        You must be 18 or older to create an account. A parent or guardian may use Care4Me to get guidance about a child in their care. In that case
        the parent or guardian is the account holder and is responsible for the information they enter.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        We will post any changes here and update the date at the top. For material changes, such as a new type of data or a new AI provider,
        we will ask for your consent again before you continue using the app.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <p>
        Questions or requests: <a href={`mailto:${LEGAL_ENTITY.privacyEmail}`}>{LEGAL_ENTITY.privacyEmail}</a> · {LEGAL_ENTITY.address}.
        See also our <Link href="/terms">Terms of Use</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          Care4Me handles some of the most personal information there is: your health. This policy explains, in plain language, exactly what we collect,
          where it goes, who can see it, and how you stay in control, in line with the Nigeria Data Protection Act 2023.
        </p>
      }
      sections={sections}
    />
  );
}
