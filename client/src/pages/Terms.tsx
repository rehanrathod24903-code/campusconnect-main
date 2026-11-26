import { Card, CardContent } from "@/components/ui/card";
import { Scale, CheckSquare, AlertCircle, FileCheck, ShieldAlert } from "lucide-react";

export default function Terms() {
  return (
    <div className="container max-w-4xl py-12 px-4 space-y-8">
      <div className="space-y-3 border-b pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground">
          <Scale className="h-3.5 w-3.5 text-primary" />
          <span>Institutional Policy</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-heading font-bold tracking-tight text-foreground">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-muted-foreground">
          Last Updated: October 12, 2026 · ITM SLS Baroda University
        </p>
      </div>

      <div className="prose prose-slate dark:prose-invert max-w-none space-y-8 text-foreground/90 leading-relaxed text-sm md:text-base">
        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-primary" /> 1. Acceptance of Terms
          </h2>
          <p>
            By accessing or utilizing the CampusConnect Event Management &amp; Notification Portal, you agree to be bound by these Terms and Conditions and all applicable university codes of conduct. If you do not agree to these terms, you must not access or use the platform.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" /> 2. User Accounts and Verification
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong className="text-foreground">Eligibility:</strong> Access is granted to current students, faculty, administrative staff, and authorized campus societies of ITM SLS Baroda University.</li>
            <li><strong className="text-foreground">Account Responsibility:</strong> You are responsible for safeguarding your credentials and for all actions initiated under your account. Promptly notify administrators of unauthorized access.</li>
            <li><strong className="text-foreground">Accurate Representation:</strong> Providing misleading information regarding university affiliation or student enrollment status is strictly prohibited.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-primary" /> 3. Event Organization &amp; Approval Governance
          </h2>
          <p>
            Event organizers must adhere to official academic scheduling and venue protocol:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong className="text-foreground">Institutional Approval:</strong> All events proposed by faculty or student clubs remain in pending status until reviewed and approved by an authorized campus approver.</li>
            <li><strong className="text-foreground">Capacity &amp; Safety:</strong> Organizers must strictly honor venue maximum seating capacities and safety regulations.</li>
            <li><strong className="text-foreground">Content Standards:</strong> Events, descriptions, and materials must comply with campus anti-discrimination policies and student welfare standards.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" /> 4. Attendance, RSVP, and Code of Conduct
          </h2>
          <p>
            Registered attendees are expected to conduct themselves with academic professionalism during all campus proceedings. Holding tickets or RSVPs without intention to attend prevents other students from participating and may result in temporary reservation restrictions.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-heading font-semibold text-foreground">
            5. Intellectual Property &amp; Platform Availability
          </h2>
          <p>
            All university marks, heraldry, portal software, and materials published on CampusConnect remain the intellectual property of ITM SLS Baroda University or their respective content licensors. The University reserves the right to maintain, update, or modify services as necessary for operational excellence.
          </p>
        </section>
      </div>

      <Card className="border bg-muted/30">
        <CardContent className="p-4 text-xs text-muted-foreground">
          Questions regarding platform policies may be directed to the University Administration at: <span className="font-mono text-foreground">admin@itmuniversity.ac.in</span>
        </CardContent>
      </Card>
    </div>
  );
}
