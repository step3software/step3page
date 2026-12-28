// Each rule ties a specific response to a bounded suggestion and a way to test it.
// Columns: question, matching choices, goal, title, proposed change, first check, brief, AI.
export const rules = [
  ['dispatch','calls sheet','time','Schedule changes','Send each crew only its changed assignments and flag unconfirmed updates for dispatch.','Check whether your scheduler already supports change notifications.','reports'],
  ['proof','messages paper none','quality','Visit completion','Collect a short closeout form against each job ID. Show supervisors visits without confirmation.','Compare one day of scheduled visits with completion records.','entry'],
  ['coverage','excel manual','quality','Authorization tracking','Compare authorized units with completed and booked visits. Flag potential overruns for authorized staff.','Verify renewal dates and units against the authoritative source.','reports'],
  ['claims','manual adhoc','cash','Claim follow-up','Group rejected claims by reason, age and assigned reviewer. Keep resubmission with billing staff.','Check one rejection report for stable reason codes.','reports'],
  ['intake','email chase','time','Client document collection','Track expected records by client and prepare reminders for missing items.','Pick one recurring engagement and list required documents.','entry'],
  ['close','manual email','owner','Month-end close','Create a recurring checklist with owners, due dates and escalation for late tasks.','Identify the last three items that delayed closing.','reports'],
  ['stock','manual late','quality','Stock discrepancies','Match inventory counts to system balances by item and location. Flag differences for review.','Compare a small group of items using a consistent count date.','invoices'],
  ['orders','copy csv','time','Order transfer','Map order fields into the fulfillment import format and flag missing SKUs.','Test the built-in importer with a fictional order.','cleanup'],
  ['scope','manual copy','time','Proposal preparation','Generate a draft from standard terms, approved prices and project inputs. Retain final review.','Separate fixed language from judgment calls in two proposals.','entry'],
  ['budget','manual late none','cash','Project margin warnings','Compare time and expenses with agreed limits before billing.','Define one threshold that should trigger a manager review.','reports'],
  ['requests','scattered manual','time','Request intake','Capture requests in one queue and assign an owner based on request type.','Count requests without an owner over one week.','entry'],
  ['handoff','manual check','time','Work handoffs','Trigger a notification when a job meets its completion criteria.','Identify the field that reliably marks a job ready.','reports'],
  ['leads','inbox','time','Inquiry routing','Use the reason for contact to assign a team member. Send unclear requests to a shared queue.','Check existing inbox filters against a week of messages.','entry'],
  ['leads','lost','cash','Unanswered inquiries','Create a queue with an owner and alert staff when a reply is overdue.','Count requests older than your agreed response window.','reports'],
  ['leads','copy','time','Lead capture','Transfer contact details into the tracker once, with a duplicate check.','Check whether the tracker supports a native web form.','entry'],
  ['client','info','time','Missing customer details','Collect the minimum required fields in one checklist and highlight incomplete submissions.','Find the question staff most often have to ask twice.','entry'],
  ['client','setup','quality','Customer setup','Create a single approved customer record and map it to required fields in downstream tools.','Identify which system owns each field before transferring data.','entry'],
  ['client','signing','owner','Pending authorizations','Track unsigned items and prepare reminders without bypassing sign-off.','Look for built-in reminders in the existing signing tool.','reports'],
  ['costs','paper','time','Supplier invoice entry','Read standard invoice layouts with templates. For exceptions, test AI suggestions with human verification.','Check if suppliers can provide structured invoice exports first.','entry',true],
  ['costs','manual','quality','Purchase matching','Compare ordered, received and billed quantities and flag discrepancies for review.','Test partial deliveries against one closed purchase order.','invoices'],
  ['costs','late','cash','Duplicate supplier bills','Identify repeated supplier, invoice number and amount combinations before payment.','Check existing duplicate warnings in accounts payable.','invoices'],
  ['admin','expiry','quality','Credential renewal','Schedule reminders by renewal date and escalate missing confirmations.','Verify expiration dates with the issuing authority.','reports'],
  ['admin','coverage','owner','Shift coverage','Filter available staff by role and qualifications. Keep final assignments with a manager.','Check which requirements the scheduling tool can already enforce.','reports'],
  ['admin','leaving','quality','Access removal','Create an exit checklist with a named reviewer for every system and require confirmation of removal.','Compare a sample role against the inventory of systems.','reports'],
  ['invoice','compare trust','cash','Unbilled work','Match billable activity with invoice lines. Flag gaps, duplicates and partial charges before invoicing.','Compare a closed period by job ID, allowing for billing delays.','invoices'],
  ['due','list late','cash','Overdue balances','Prepare reminders by invoice age, excluding disputed or recently paid items.','Look for aging and reminder settings in your accounting system.','reports'],
  ['receipts','manual export','cash','Payment reconciliation','Match deposits with open items and send split payments or fee differences to a reviewer.','Check whether bank feeds already support your common matches.','invoices'],
  ['time','paper copy','time','Timesheet preparation','Collect approved hours in one format and generate a payroll import file.','Confirm required columns with your payroll provider.','payroll'],
  ['exceptions','manual late','quality','Payroll exceptions','Flag missing shifts, duplicate time and unusual hours before a person approves payroll.','Test the rules against a closed pay period.','payroll'],
  ['join','manual lists','time','Staff onboarding','Create a role-specific setup checklist and track missing approvals. Require authorization before granting access.','Compare the steps needed for two roles.','entry'],
  ['approval','owner email','owner','Approval routing','Route routine items to designated reviewers and reserve exceptions for the owner.','Document who can approve each type of request.','reports'],
  ['away','replies','owner','Inquiry coverage','Acknowledge incoming requests and schedule a reminder for the promised response.','Identify inquiries safe to acknowledge automatically.','entry'],
  ['away','deadlines','owner','Deadline reminders','Create reminders from recurring due dates and surface overdue items.','Check recurring calendar options first.','reports'],
  ['away','reports','owner','Customer updates','Prepare a status summary from project milestones and queue it for review.','Select a status field that stays current.','reports'],
  ['transfer','copy','time','Repeated data entry','Map shared fields once and prepare records for review before submission.','Look for existing import tools in the receiving system.','entry'],
  ['transfer','files','time','File conversion','Standardize headings, dates and amounts. Reject invalid rows before import.','Compare two exports against the destination template.','cleanup'],
  ['report','combine repeat late','time','Management reporting','Generate recurring summaries and flag missing sources instead of publishing incomplete totals.','Check whether a saved report or query covers the routine steps.','reports'],
  ['documents','key','quality','Document extraction','Use templates for fixed layouts. For variable layouts, test AI extraction with a reviewer checking every field.','Compare results on synthetic examples before considering live data.','entry',true],
  ['documents','sort','time','Document routing','Route known senders with rules. Test AI suggestions only for ambiguous documents, with human confirmation.','Count files that sender and filename rules cannot classify.','entry',true],
  ['checks','none sample','quality','AI quality checks','Add a review queue for uncertain or consequential output and record corrections before release.','Define unacceptable errors and who must sign off.','reports']
];

export function opportunities(a) {
  return rules.filter(([key, options]) => options.split(' ').includes(a[key]))
    .map(([key,, goal, title, action, check, brief, ai = false]) =>
      ({ key, title, action, check, brief, ai, priority: goal === a.priority }))
    .sort((a, b) => Number(b.priority) - Number(a.priority));
}
