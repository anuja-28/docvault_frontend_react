import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "../styles/DocList.css";

function DocList() {

  const [documents, setDocuments] = useState([]);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    const response = await apiRequest("/api/docs/list");

    if (!response.ok) {
      return;
    }
    const data = await response.json();
    setDocuments(data);
  };

  const handleDownload = async (doc) => {
    try {
      const response = await apiRequest(`/api/docs/download/${doc.documentId}`);

      if (!response.ok) {
        showError("Download failed");
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = doc.originalFileName || doc.title;
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      showError("Download failed", "Please try again.");
    }
  };

  const handleDelete = async (doc) => {
    const confirmed = await confirmDelete(doc.title);

    if (!confirmed) {
      return;
    }

    try {
      const response = await apiRequest(`/api/docs/delete/${doc.documentId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const message = await response.text();
        showError("Delete failed", message);
        return;
      }

      setDocuments((prevDocs) =>
        prevDocs.filter((d) => d.documentId !== doc.documentId)
      );
      showSuccess("Document deleted");
    } catch (error) {
      showError("Delete failed", "Please try again.");
    }
  };

  const canPreview = (type) => {
    return (
      type.startsWith("image/") ||
      type === "application/pdf" ||
      type.startsWith("text/")
    );
  };

  const handlePreview = async (doc) => {
    const type = doc.fileType || "";

    if (!canPreview(type)) {
      showWarning("Preview not available", "Please download this file instead.");
      return;
    }

    try {
      const response = await apiRequest(`/api/docs/download/${doc.documentId}`);

      if (!response.ok) {
        showError("Preview failed");
        return;
      }

      const blob = await response.blob();
      const typedBlob = new Blob([blob], { type });
      const url = window.URL.createObjectURL(typedBlob);

      setPreview({ url, type, name: doc.title });
    } catch (error) {
      showError("Preview failed", "Please try again.");
    }
  };

  const closePreview = () => {
    if (preview) {
      window.URL.revokeObjectURL(preview.url);
    }
    setPreview(null);
  };

  return (
    <div className="card shadow-sm border-0">

      <div className="card-header bg-white px-4 py-3">
        <h5 className="mb-0">My Documents</h5>
      </div>

      {documents.length === 0 ? (
        <div className="card-body text-center text-secondary py-5">
          <i className="fas fa-file-alt fa-2x mb-3"></i>
          <p className="mb-0">No documents uploaded yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">

            <thead className="table-light">
              <tr>
                <th className="px-4 py-3">Sr No</th>
                <th className="py-3">Document</th>
                <th className="py-3">File Type</th>
                <th className="py-3">Size</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {documents.map((doc, index) => (
                <tr key={doc.documentId}>
                  <td className="px-4 py-3">{index + 1}</td>
                  <td className="py-3">{doc.title}</td>
                  <td className="py-3">{doc.fileType}</td>
                  <td className="py-3">{(doc.fileSize / 1024).toFixed(2)} KB</td>
                  <td className="px-4 py-3">
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-sm btn-success"
                        title="Preview"
                        onClick={() => handlePreview(doc)}
                      >
                        <i className="fas fa-eye"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-primary"
                        title="Download"
                        onClick={() => handleDownload(doc)}
                      >
                        <i className="fas fa-download"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        title="Delete"
                        onClick={() => handleDelete(doc)}
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}

      {preview && (
        <>
          <div className="modal d-block" tabIndex="-1" onClick={closePreview}>
            <div
              className="modal-dialog modal-dialog-centered"
              style={{ maxWidth: "900px", width: "90vw" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content">

                <div className="modal-header">
                  <h5 className="modal-title">{preview.name}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closePreview}
                  ></button>
                </div>

                <div
                  className="modal-body d-flex justify-content-center align-items-center"
                  style={{ height: "70vh", overflow: "auto" }}
                >
                  {preview.type.startsWith("image/") ? (
                    <img
                      src={preview.url}
                      alt={preview.name}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        objectFit: "contain"
                      }}
                    />
                  ) : (
                    <iframe
                      src={preview.url}
                      title={preview.name}
                      style={{ width: "100%", height: "100%", border: 0 }}
                    />
                  )}
                </div>

              </div>
            </div>
          </div>
          <div className="modal-backdrop show"></div>
        </>
      )}

    </div>
  );
}

export default DocList;