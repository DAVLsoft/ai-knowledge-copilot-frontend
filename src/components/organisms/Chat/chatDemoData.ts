import type { ChatCitation } from "@/types/chat";

interface DemoMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: ChatCitation[];
}

export const DEMO_MESSAGES: DemoMessage[] = [
  {
    id: "demo-user-1",
    role: "user",
    content: "What should I include in a project handoff?",
  },
  {
    id: "demo-assistant-1",
    role: "assistant",
    content:
      "A project handoff should summarize the current status, outstanding tasks, key contacts, and where the team can find the relevant files.",
    citations: [
      {
        document_id: "d4f7d8f8-15bc-4f4c-9a9d-bd1f6c93a71a",
        filename: "project-handoff-guide.pdf",
        chunk_index: 2,
        page_number: 4,
        snippet:
          "A useful handoff records current status, open actions, owners, important contacts, and links to working documents.",
        score: 0.96,
      },
      {
        document_id: "cc6e7072-6af2-47a5-9d67-e5e2c866c281",
        filename: "team-workflow.docx",
        chunk_index: 5,
        page_number: 7,
        snippet:
          "Before transferring ownership, identify pending decisions and the person responsible for each next step.",
        score: 0.88,
      },
    ],
  },
  {
    id: "demo-assistant-2",
    role: "assistant",
    content:
      "A project handoff should summarize the current status, outstanding tasks, key contacts, and where the team can find the relevant files.",
    citations: [
      {
        document_id: "d4f7d8f8-15bc-4f4c-9a9d-bd1f6c93a71a",
        filename: "project-handoff-guide.pdf",
        chunk_index: 2,
        page_number: 4,
        snippet:
          "A useful handoff records current status, open actions, owners, important contacts, and links to working documents.",
        score: 0.96,
      },
      {
        document_id: "cc6e7072-6af2-47a5-9d67-e5e2c866c281",
        filename: "team-workflow.docx",
        chunk_index: 5,
        page_number: 7,
        snippet:
          "Before transferring ownership, identify pending decisions and the person responsible for each next step.",
        score: 0.88,
      },
    ],
  },
  {
    id: "demo-assistant-3",
    role: "assistant",
    content:
      "A project handoff should summarize the current status, outstanding tasks, key contacts, and where the team can find the relevant files.",
    citations: [
      {
        document_id: "d4f7d8f8-15bc-4f4c-9a9d-bd1f6c93a71a",
        filename: "project-handoff-guide.pdf",
        chunk_index: 2,
        page_number: 4,
        snippet:
          "A useful handoff records current status, open actions, owners, important contacts, and links to working documents.",
        score: 0.96,
      },
      {
        document_id: "cc6e7072-6af2-47a5-9d67-e5e2c866c281",
        filename: "team-workflow.docx",
        chunk_index: 5,
        page_number: 7,
        snippet:
          "Before transferring ownership, identify pending decisions and the person responsible for each next step.",
        score: 0.88,
      },
    ],
  },
  {
    id: "demo-user-2",
    role: "user",
    content: "Who owns the remaining tasks?",
  },
  {
    id: "demo-assistant-4",
    role: "assistant",
    content:
      "The handoff guide recommends assigning an owner to every open action before the project changes hands.",
    citations: [
      {
        document_id: "d4f7d8f8-15bc-4f4c-9a9d-bd1f6c93a71a",
        filename: "project-handoff-guide.pdf",
        chunk_index: 3,
        page_number: 5,
        snippet:
          "List every open action with one clearly identified owner and an expected next step.",
        score: 0.92,
      },
    ],
  },
];
