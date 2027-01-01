import { createContext, useContext, useState } from "react";

const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(() => {
    return localStorage.getItem("collabsphere-workspace-id") || "";
  });

  function selectWorkspace(workspaceId) {
    setSelectedWorkspaceId(workspaceId);

    if (workspaceId) {
      localStorage.setItem("collabsphere-workspace-id", workspaceId);
    } else {
      localStorage.removeItem("collabsphere-workspace-id");
    }
  }

  return (
    <WorkspaceContext.Provider value={{ selectedWorkspaceId, selectWorkspace }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used within WorkspaceProvider.");
  }

  return context;
}
