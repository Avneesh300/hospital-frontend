import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Send, CheckCheck } from "lucide-react";
import axiosInstance from "../helpers/axiosInstance";

const formatTime = (value) => {
    if (!value) return "";
    const d = new Date(value.replace(" ", "T"));
    if (isNaN(d)) return "";
    return d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

export default function ChatBox({ doctorId, patientId, myRole, senderId, title }) {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const bottomRef = useRef(null);
    const chatContainerRef = useRef(null);

    const fetchMessages = async (showLoader = false) => {
        if (!doctorId || !patientId) return;
        try {
            if (showLoader) setLoading(true);
            const formdata = new FormData();
            formdata.append("doctor_id", doctorId);
            formdata.append("patient_id", patientId);
            formdata.append("viewer_type", myRole);
            const response = await axiosInstance.post("chat_list", formdata);
            if (response.data.status === "success") {
                setMessages(response.data.data || []);

            } else {
                setMessages([]);

            }
        } catch (err) {
            if (showLoader) {
                toast.error(err?.response?.data?.message || "Chat load nahi ho payi");
            }
        } finally {
            if (showLoader) setLoading(false);
        }
    };

    useEffect(() => {
        setMessages([]);
        fetchMessages(true);
        const timer = setInterval(() => fetchMessages(false), 5000);
        return () => clearInterval(timer);
    }, [doctorId, patientId]);

    useEffect(() => {
        const chatBox = chatContainerRef.current;

        if (chatBox) {
            chatBox.scrollTo({
                top: chatBox.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        const msg = text.trim();
        if (!msg) return;
        try {
            setSending(true);
            const formdata = new FormData();
            formdata.append("doctor_id", doctorId);
            formdata.append("patient_id", patientId);
            formdata.append("sender_id", senderId);
            formdata.append("sender_type", myRole);
            formdata.append("message", msg);
            const response = await axiosInstance.post("chat_send", formdata);
            if (response.data.status === "success") {
                setText("");
                await fetchMessages(false);
            } else {
                toast.error(response.data.message || "Message send nahi hua");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong");
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="card shadow-sm">
            <div className="card-header bg-success text-white fw-semibold">
                {title || "Chat"}
            </div>

            <div
                className="card-body p-3"
                style={{ height: 380, overflowY: "auto", background: "#efeae2" }}
                ref={chatContainerRef}

            >
                {loading ? (
                    <div className="text-center text-body-secondary py-5">
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Loading chat...
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-body-secondary py-5">
                        Abhi koi message nahi hai. Chat shuru karo.
                    </div>
                ) : (
                    messages.map((m) => {
                        const isMine = m.sender_type === myRole;
                        return (
                            <div
                                key={m.id}
                                className={`d-flex mb-2 ${isMine ? "justify-content-end" : "justify-content-start"}`}

                            >
                                <div
                                    className="px-3 py-2 rounded shadow-sm"
                                    style={{
                                        maxWidth: "75%",
                                        background: isMine ? "#d9fdd3" : "#ffffff",
                                    }}
                                >
                                    <div className="text-break" style={{ whiteSpace: "pre-wrap" }}>
                                        {m.message}
                                    </div>
                                    <div className="text-end text-body-secondary" style={{ fontSize: 11 }}>
                                        {formatTime(m.created_at)}
                                    </div>
                                    {m.sender_type === myRole && (
                                        <CheckCheck
                                            size={16}
                                            color={String(m.is_read) === "1" ? "#15ec64" : "#9ca3af"}
                                            strokeWidth={2}
                                        />
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}

            </div>

            <form onSubmit={handleSend} className="card-footer d-flex gap-2">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Type a message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    disabled={sending}
                />
                <button
                    type="submit"
                    className="btn btn-success d-flex align-items-center gap-1"
                    disabled={sending || !text.trim()}
                >
                    {sending ? (
                        <span className="spinner-border spinner-border-sm"></span>
                    ) : (
                        <Send size={16} />
                    )}
                </button>
            </form>
        </div>
    );
}