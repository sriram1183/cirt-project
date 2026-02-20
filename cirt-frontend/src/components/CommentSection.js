import { useState, useEffect } from "react";

function CommentSection({ reportId }) {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(true);

    const fetchComments = () => {
        fetch(`http://localhost:8080/api/comments?reportId=${reportId}`, {
            headers: {
                "Authorization": localStorage.getItem("auth")
            }
        })
            .then(res => res.json())
            .then(data => {
                setComments(data);
                setLoading(false);
            })
            .catch(err => console.error("Error fetching comments:", err));
    };

    useEffect(() => {
        fetchComments();
    }, [reportId]);

    const handlePostComment = (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        fetch("http://localhost:8080/api/comments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": localStorage.getItem("auth")
            },
            body: JSON.stringify({
                reportId: reportId,
                text: newComment
            })
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed to post comment");
                return res.json();
            })
            .then(() => {
                setNewComment("");
                fetchComments(); // Refresh list
            })
            .catch(err => alert(err.message));
    };

    return (
        <div style={{ marginTop: "20px", borderTop: "1px solid #eee", paddingTop: "15px" }}>
            <h4>Discussion</h4>

            {/* COMMENTS LIST */}
            <div style={{ maxHeight: "200px", overflowY: "auto", marginBottom: "15px", border: "1px solid #f0f0f0", borderRadius: "5px", padding: "10px", backgroundColor: "#fff" }}>
                {loading && <p style={{ fontSize: "12px", color: "#666" }}>Loading comments...</p>}
                {!loading && comments.length === 0 && <p style={{ fontSize: "12px", color: "#999" }}>No comments yet.</p>}

                {comments.map(c => (
                    <div key={c.id} style={{ marginBottom: "10px", paddingBottom: "8px", borderBottom: "1px solid #f9f9f9" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#555" }}>
                            <strong>{c.authorName}</strong>
                            <span>{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <p style={{ margin: "5px 0 0 0", fontSize: "14px" }}>{c.text}</p>
                    </div>
                ))}
            </div>

            {/* POST COMMENT FORM */}
            <form onSubmit={handlePostComment} style={{ display: "flex", gap: "10px" }}>
                <input
                    type="text"
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid #ddd" }}
                />
                <button type="submit" style={{ padding: "8px 16px", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                    Post
                </button>
            </form>
        </div>
    );
}

export default CommentSection;
