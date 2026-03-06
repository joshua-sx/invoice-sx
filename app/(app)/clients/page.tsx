"use client";

import { useCallback, useState } from "react";
import { Users } from "lucide-react";
import { saveClient } from "@/lib/clients";
import { TERRITORIES } from "@/lib/territories";
import { PageHeader } from "@/components/shell/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ClientList } from "@/components/clients/client-list";
import { ClientEditor } from "@/components/clients/client-editor";

export default function ClientsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleNew = useCallback(async () => {
    const client = await saveClient({
      name: "New Client",
      address: "",
      territoryId: TERRITORIES[0].id,
    });
    setSelectedId(client.id);
  }, []);

  return (
    <div className="flex h-full flex-col">
      <PageHeader title="Clients" />
      <div className="flex flex-1 overflow-hidden">
        <ClientList
          selectedId={selectedId}
          onSelect={setSelectedId}
          onNew={handleNew}
        />
        {selectedId ? (
          <ClientEditor
            key={selectedId}
            clientId={selectedId}
            onDeleted={() => setSelectedId(null)}
          />
        ) : (
          <div className="flex-1">
            <EmptyState
              icon={<Users className="h-10 w-10" />}
              title="Select a client"
              description="Choose a client from the sidebar or create a new one."
              action={
                <button
                  type="button"
                  onClick={handleNew}
                  className="rounded-md bg-n-blue px-3 py-1.5 text-sm text-white transition-colors hover:bg-blue-600"
                >
                  New client
                </button>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
