import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "../styles/DocList.css";

function DocList() {

  const [documents, setDocuments] = useState([]);
  const [preview, setPreview] = useState(null);

  const [editDoc, setEditDoc] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editFile, setEditFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDocuments(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  const loadDocuments = async (query = search) => {
    const trimmed = query.trim();

    const endpoint = trimmed
      ? `/api/docs/search?str=${encodeURIComponent(trimmed)}`
      : "/api/docs/list";

    const response = await apiRequest(endpoint);

    if (!response.ok) {
      return;
    }

    const data = await response.json();
    setDocuments(data);
  };

  const getDownloadName = (doc) => {
  const original = doc.originalFileName || "";
  const dot = original.lastIndexOf(".");
  const extension = dot >= 0 ? original.substring(dot) : "";
  const title = (doc.title || "").trim();

  if (!title) {
    return original;
  }

  if (extension && title.toLowerCase().endsWith(extension.toLowerCase())) {
    return title;
  }

  return title + extension;
};

  const handleDownload = async (doc) => {
    try {
      const response = await apiRequest(`/api/docs/download/${doc.documentId}`);

      if (!response.ok) {
        alert("Download failed.");
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = getDownloadName(doc);
      link.click();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Download failed. Please try again.");
    }
  };

  const handleDelete = async (doc) => {
    const confirmed = window.confirm(
      `Delete "${doc.title}"? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await apiRequest(`/api/docs/delete/${doc.documentId}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const message = await response.text();
        alert(message || "Delete failed.");
        return;
      }

      setDocuments((prevDocs) =>
        prevDocs.filter((d) => d.documentId !== doc.documentId)
      );
    } catch (error) {
      alert("Delete failed. Please try again.");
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
      alert("Preview is not available for this file type. Please download it instead.");
      return;
    }

    try {
      const response = await apiRequest(`/api/docs/download/${doc.documentId}`);

      if (!response.ok) {
        alert("Preview failed.");
        return;
      }

      const blob = await response.blob();
      const typedBlob = new Blob([blob], { type });
      const url = window.URL.createObjectURL(typedBlob);

      setPreview({ url, type, name: doc.title });
    } catch (error) {
      alert("Preview failed. Please try again.");
    }
  };

  const closePreview = () => {
    if (preview) {
      window.URL.revokeObjectURL(preview.url);
    }
    setPreview(null);
  };

  const openEdit = (doc) => {
    setEditDoc(doc);
    setEditTitle(doc.title);
    setEditFile(null);
  };

  const closeEdit = () => {
    setEditDoc(null);
    setEditTitle("");
    setEditFile(null);
  };

  const handleUpdate = async () => {
    if (!editTitle.trim()) {
      alert("Title cannot be empty.");
      return;
    }

    const formData = new FormData();
    formData.append("title", editTitle.trim());

    if (editFile) {
      formData.append("file", editFile);
    }

    setSaving(true);

    try {
      const response = await apiRequest(`/api/docs/update/${editDoc.documentId}`, {
        method: "PUT",
        body: formData
      });

      if (!response.ok) {
        const message = await response.text();
        alert(message || "Update failed.");
        return;
      }

      closeEdit();
      loadDocuments();
    } catch (error) {
      alert("Update failed. The file may be too large (max 10MB) or the server is not reachable.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card shadow-sm border-0">

      <div className="card-header bg-white px-4 py-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
        <h5 className="mb-0">My Documents</h5>

        <input
          type="search"
          className="form-control"
          style={{ maxWidth: "280px" }}
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {documents.length === 0 ? (
        <div className="card-body text-center text-secondary py-5">
          <i className="fas fa-file-alt fa-2x mb-3"></i>
          <p className="mb-0">
            {search.trim()
              ? "No documents match your search."
              : "No documents uploaded yet."}
          </p>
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
                        className="btn btn-sm btn-warning"
                        title="Edit"
                        onClick={() => openEdit(doc)}
                      >
                        <i className="fas fa-pen"></i>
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

      {/* edit modal */}

      {editDoc && (
        <>
          <div className="modal d-block" tabIndex="-1" onClick={closeEdit}>
            <div
              className="modal-dialog modal-dialog-centered"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content">

                <div className="modal-header">
                  <h5 className="modal-title">Edit document</h5>
                  <button type="button" className="btn-close" onClick={closeEdit}></button>
                </div>

                <div className="modal-body">

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Title</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="form-label fw-semibold">Replace file (optional)</label>
                    <input
                      type="file"
                      className="form-control"
                      onChange={(e) => setEditFile(e.target.files[0] || null)}
                    />
                    <div className="form-text">
                      Current file: {editDoc.originalFileName}. Leave empty to keep it.
                    </div>
                  </div>

                </div>

                <div className="modal-footer">
                  <button className="btn btn-outline-secondary" onClick={closeEdit}>
                    Cancel
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={handleUpdate}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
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