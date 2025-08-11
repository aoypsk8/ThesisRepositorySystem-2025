import React from "react";
import { useNavigate } from "react-router-dom";

const PDFViewer = ({ pdfUrl, canDownload, comments = [], commentInput }) => {
    const navigate = useNavigate();

    return (
        <div className="p-4 max-w-6xl mx-auto">
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className="mb-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
                ← Back
            </button>

            {/* PDF Display */}
            <div className="w-full">
                <iframe
                    src={`${pdfUrl}#toolbar=0`}
                    width="100%"
                    height="600px"
                    style={{ border: "none" }}
                    title="PDF Document"
                ></iframe>
            </div>

            {/* Download Button */}
            {canDownload && (
                <div className="mt-4 text-center">
                    <a
                        href={pdfUrl}
                        download
                        className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600"
                    >
                        📥 Download PDF
                    </a>
                </div>
            )}

            {/* Comments Section */}
            <div className="mt-10 text-left">
                <h3 className="text-xl font-bold mb-3">💬 Comments:</h3>
                {comments.length === 0 ? (
                    <p className="text-gray-500 italic">No comments available.</p>
                ) : (
                    <ul className="space-y-4">
                        {comments.map((comment, index) => (
                            <li key={index} className="bg-gray-100 border p-4 rounded-md shadow-sm">
                                <div className="flex items-start gap-4">
                                    {/* User Avatar */}
                                    <img
                                        src={comment.ProfileImage || "/default-user.png"}
                                        alt="User"
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                    <div>
                                        {/* User Name */}
                                        <p className="font-semibold text-sm text-gray-800">
                                            {comment.UFirstName} {comment.ULastName}
                                        </p>
                                        {/* Comment Content */}
                                        <p className="text-gray-700 text-sm mt-1">
                                            {comment.comment}
                                        </p>
                                        {/* Optional: Timestamp */}
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(comment.commented_at).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Add Comment Section */}
            {commentInput && <div>{commentInput}</div>}
        </div>
    );
};

export default PDFViewer;
