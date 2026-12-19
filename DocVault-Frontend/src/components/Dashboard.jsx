import { useState, useEffect } from "react";
import DocList from "./DocList";
import { apiRequest } from "../services/api";

function Dashboard({ onLogout }) {

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadMessage, setUploadMessage] = useState("");
  const [refreshList, setRefreshList] = useState(0);

  useEffect(() => {
    if (!uploadMessage) {
      return;
    }

    const timer = setTimeout(() => {
      setUploadMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [uploadMessage]);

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
      setRefreshList((prev) => prev + 1);
    } catch (error) {
      setUploadMessage(
        "Upload failed. The file may be too large (max 10MB) or the server is not reachable."
      );
    }
  };

  const isSuccess = uploadMessage.startsWith("Document uploaded");

  return (
    <div>

      <nav
        className="navbar navbar-dark px-3 px-md-4"
        style={{ backgroundColor: "#0f172a" }}
      >
        <span className="navbar-brand fw-bold mb-0">
          <i className="fas fa-folder-open me-2"></i>DocVault
        </span>

        <button className="btn btn-outline-light btn-sm" onClick={onLogout}>
          <i className="fas fa-sign-out-alt me-1"></i> Logout
        </button>
      </nav>

      <main
        className="container px-3 px-md-4 py-5"
        style={{ maxWidth: "960px" }}
      >

        <section className="mb-5">
          <h2 className="fw-bold mb-1">Welcome back 👋</h2>
          <p className="text-secondary mb-0">
            Manage your documents securely and easily.
          </p>
        </section>

        <section className="card shadow-sm border-0 mb-5">
          <div className="card-body p-4">

            <h5 className="card-title">Upload a document</h5>
            <p className="text-secondary">
              Store your documents securely in DocVault.
            </p>

            <div className="d-flex flex-column flex-sm-row gap-2">
              <input
                key={refreshList}
                type="file"
                className="form-control"
                onChange={(e) => setSelectedFile(e.target.files[0])}
              />

              <button
                className="btn btn-primary text-nowrap"
                onClick={handleUpload}
              >
                <i className="fas fa-upload me-2"></i>Upload
              </button>
            </div>

            {uploadMessage && (
              <div
                className={`alert ${isSuccess ? "alert-success" : "alert-danger"} mt-3 mb-0 py-2`}
              >
                {uploadMessage}
              </div>
            )}

          </div>
        </section>

        <section>
          <DocList key={refreshList} />
        </section>

      </main>

    </div>
  );
}

export default Dashboard;