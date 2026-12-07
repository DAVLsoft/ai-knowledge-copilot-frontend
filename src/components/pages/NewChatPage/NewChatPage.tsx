import { Chat } from "@/components/organisms/Chat/Chat";

export const NewChatPage: React.FC = () => {
  return (
    <section className="flex h-full min-h-0 flex-1 flex-col">
      <Chat workspaceId="workspace-1" />
    </section>
  );
};
