import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { unwrapResult } from '@reduxjs/toolkit';
import PDFViewer from './PDFViewer';
import {
    editThesisView,
    addThesisWatchHistory,
    fetchAllThesis,
    addComment,
    addThesisFavorite
} from '../features/thesis/thesisAction';

function ThesisViewer() {
    const { id } = useParams();
    const dispatch = useDispatch();
    const { userInfo } = useSelector(state => state.user);
    const [thesis, setThesis] = useState(null);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);

    const loadThesis = async () => {
        try {
            const result = await dispatch(fetchAllThesis());
            const data = unwrapResult(result);
            const found = data.data.find(t => t.THID === parseInt(id));
            if (found) {
                setThesis(found);
            }
        } catch (error) {
            console.error("Error loading thesis:", error);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            await loadThesis();
            await dispatch(editThesisView(id));
            await dispatch(addThesisWatchHistory({ thesisId: id, userId: userInfo.UID }));
        };
        fetchData();
    }, [dispatch, id, userInfo]);

    const handleCommentSubmit = async () => {
        if (!newComment.trim()) return;
        setLoading(true);
        try {
            await dispatch(addComment({
                user_id: userInfo.UID,
                thesis_id: id,
                comment: newComment
            }));
            setNewComment('');
            await loadThesis(); // Refresh comments
        } catch (error) {
            console.error('Failed to add comment:', error);
        } finally {
            setLoading(false);
        }
    };

    const commentInput = (
        <div className="mt-10 max-w-4xl mx-auto p-4">
            <h3 className="text-xl font-semibold mb-2">✍️ Add a Comment:</h3>
            <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write your comment here..."
                className="w-full border rounded-md p-3 mb-2"
                rows={3}
            />
            <button
                onClick={handleCommentSubmit}
                disabled={loading}
                className="bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
            >
                {loading ? 'Submitting...' : 'Submit Comment'}
            </button>
        </div>
    );
    const handleFavorite = async () => {
        try {
            await dispatch(addThesisFavorite({
                userId: userInfo.UID,
                thesisId: thesis.THID
            }));
            alert("✅ Thesis added to favorites!");
        } catch (error) {
            console.error('Failed to favorite thesis:', error);
            alert("❌ Failed to add to favorites.");
        }
    };


    return (
        <div>
            <div className="max-w-4xl mx-auto p-4">
                <button
                    onClick={handleFavorite}
                    className="bg-yellow-400 text-black px-5 py-2 rounded hover:bg-yellow-500 mr-4"
                >
                    ⭐ Add to Favorites
                </button>
            </div>
            {thesis ? (
                <>
                    <PDFViewer
                        pdfUrl={thesis.FileURL}
                        canDownload={thesis.CanDownload === 1}
                        comments={thesis.comments || []}
                    />

                    {commentInput}
                </>
            ) : (
                <p className="text-center mt-10">Loading thesis...</p>
            )}
        </div>
    );

}

export default ThesisViewer;
