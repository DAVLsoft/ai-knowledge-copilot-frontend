import { useParams } from "react-router-dom";

import { Chat } from "@/components/organisms/Chat/Chat";

export const NewChatPage: React.FC = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col">
      <Chat workspaceId={workspaceId} />
    </section>
  );
};
