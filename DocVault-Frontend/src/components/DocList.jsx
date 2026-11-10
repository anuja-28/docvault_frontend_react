import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "../styles/DocList.css";

function DocList() {

  const [documents, setDocuments] = useState([]);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {

    const response = await apiRequest("/api/docs/list");

    const data = await response.json();

    setDocuments(data);
  };

 return (
  <div className="document-list">

    <h2>My Documents</h2>

    {documents.length === 0 ? (
      <p>No documents uploaded yet.</p>
    ) : (

      <table className="documents-table">

        <thead>
          <tr>
            <th>Document</th>
            <th>File Type</th>
            <th>Size</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {documents.map((document) => (
            <tr key={document.documentId}>

              <td>{document.title}</td>

              <td>{document.fileType}</td>

              <td>
                {(document.fileSize / 1024).toFixed(2)} KB
              </td>

              <td>
                <button>Download</button>
              </td>

            </tr>
          ))}
        </tbody>

      </table>

    )}

  </div>
);
}

export default DocList;