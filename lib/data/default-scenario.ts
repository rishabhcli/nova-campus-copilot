import type { CampusScenario } from "../types";

export const defaultScenario: CampusScenario = {
  student: {
    name: "Jordan Lee",
    highSchool: "Roosevelt High School",
    intendedMajor: "Biomedical Engineering",
    location: "Seattle, WA",
    graduationYear: 2026,
  },
  communications: [
    {
      id: "aid-verification",
      sender: "Pacific State University Financial Aid",
      subject: "Verification worksheet and tax return due March 15",
      channel: "portal",
      receivedAt: "2026-03-10T09:15:00-07:00",
      tag: "financial-aid",
      body:
        "Your 2026-2027 aid package is on hold until we receive a signed verification worksheet and your parent 2024 tax return. Upload both documents by Saturday, March 15 at 11:59 PM PDT. If the documents arrive after the deadline, your offer may be recalculated after orientation billing begins.",
    },
    {
      id: "scholarship-interview",
      sender: "Horizon STEM Scholarship",
      subject: "Please confirm your finalist interview slot",
      channel: "email",
      receivedAt: "2026-03-11T14:40:00-07:00",
      tag: "scholarship",
      body:
        "Congratulations again on making the finalist round. Please select one of the remaining interview slots by Thursday, March 13 at 5:00 PM PDT. Candidates who do not confirm by that time will be released from consideration and the slot will go to an alternate student.",
    },
    {
      id: "housing-deposit",
      sender: "Cedar Hall Housing",
      subject: "Your room selection expires in 48 hours",
      channel: "email",
      receivedAt: "2026-03-11T08:05:00-07:00",
      tag: "housing",
      body:
        "A double room in Cedar Hall is ready for you. To hold the assignment, submit the $250 housing deposit within 48 hours of this message. If payment is not received before the hold expires, the room will be offered to the next student on the list.",
    },
    {
      id: "fafsa-correction",
      sender: "State Promise Grant Program",
      subject: "FAFSA correction needed before disbursement",
      channel: "email",
      receivedAt: "2026-03-09T11:20:00-07:00",
      tag: "scholarship",
      body:
        "We received your FAFSA, but the parent signature section is incomplete. Submit the correction and re-send the processed FAFSA by March 22 to remain eligible for the State Promise Grant. We cannot release funds until the corrected FAFSA is on file.",
    },
    {
      id: "final-transcript",
      sender: "Lakeshore College Admissions",
      subject: "Final transcript reminder for enrolled students",
      channel: "portal",
      receivedAt: "2026-03-08T16:55:00-07:00",
      tag: "admissions",
      body:
        "Welcome to Lakeshore College. After graduation, ask your high school counseling office to send your final transcript so it arrives no later than July 1. Students missing a final transcript can have registration and move-in access paused until the record is received.",
    },
    {
      id: "advisor-note",
      sender: "First-Year Advising",
      subject: "Optional pre-orientation planning webinar",
      channel: "email",
      receivedAt: "2026-03-07T08:00:00-07:00",
      tag: "advisor",
      body:
        "We are hosting an optional webinar next Tuesday on comparing financial aid packages. There is no action required, but we recommend attending if you are still deciding between schools.",
    },
  ],
};
