import { useState } from "react";
import DocList from "./DocList";
import { apiRequest } from "../services/api";





function Dashboard({ onLogout }) {

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [refreshList, setRefreshList] = useState(0);
  const handleUpload = async () => {

    if (!selectedFile) {
      setUploadMessage("Please select a file first.");
      return;
    }

    const formData = new FormData();

    formData.append("file", selectedFile);

    try {
  const response = await apiRequest("/api/docs/upload", {
    method: "POST",
    body: formData
  });

  const data = await response.text();

  if (!response.ok) {
    setUploadMessage(data);
    return;
  }

  setUploadMessage("Document uploaded successfully!");
  setSelectedFile(null);
  setRefreshList(prev => prev + 1);
} catch (error) {
  setUploadMessage("Upload failed. The file may be too large (max 10MB) or the server is not reachable.");
}
  };

  return (
    <div className="dashboard">

      <header className="dashboard-header">
        <div className="dashboard-logo">
          DocVault
        </div>

        <button
          className="logout-button"
          onClick={onLogout}
        >
          Logout
        </button>
      </header>

      <main className="dashboard-content">

        <section className="welcome-section">
          <h1>Welcome back 👋</h1>
          <p>
            Manage your documents securely and easily.
          </p>
        </section>

        <section className="upload-card">

          <h2>Upload a document</h2>

          <p>Store your documents securely in DocVault.</p>

          <input
            type="file"
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />

          {selectedFile && (
            <p>Selected: {selectedFile.name}</p>
          )}

          <button
            className="upload-button"
            onClick={handleUpload}
          >
            Upload Document
          </button>

          {uploadMessage && (
            <p>{uploadMessage}</p>
          )}

        </section>

        <section className="documents-section">
         <DocList key={refreshList} />
        </section>

      </main>

    </div>
  );
}

export default Dashboard;