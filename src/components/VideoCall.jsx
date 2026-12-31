import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Video, PhoneOff, Phone } from "lucide-react";
import { onChat, sendChat } from "../helpers/chatSocket";

// STUN server: apna public address pata karne ke liye
const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

// stream ko <video> me lagane wala chhota helper
const Stream = ({ stream, muted, className, style }) => (
    <video
        autoPlay
        playsInline
        muted={muted}
        className={className}
        style={style}
        ref={(el) => { if (el && el.srcObject !== stream) el.srcObject = stream; }}
    />
);

// camera/mic error ka simple message
const mediaError = (err) => {
    console.error("Media error:", err);
    if (err.message === "INSECURE_ORIGIN") toast.error("Camera ke liye site ko https ya localhost se kholo");
    else if (err.name === "NotFoundError") toast.error("Camera/mic nahi mila, headset lagayein");
    else if (err.name === "NotAllowedError") toast.error("Camera/mic ki permission allow karein");
    else toast.error(`Camera/mic error: ${err.name}`);
};

export default function VideoCall({ doctorId, patientId, myRole, online }) {
    // idle | calling | incoming | connected
    const [status, setStatus] = useState("idle");
    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);

    const pcRef = useRef(null);      // RTCPeerConnection
    const localRef = useRef(null);   // apna camera stream
    const iceRef = useRef([]);       // jaldi aaye network candidates

    // samne wale ko message bhejo
    const signal = (data) =>
        sendChat({
            action: "signal",
            doctor_id: doctorId,
            patient_id: patientId,
            data: { ...data, from: myRole },
        });

    // camera + mic on karo (camera na ho to sirf audio)
    const getMedia = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            throw new Error("INSECURE_ORIGIN");
        }
        const devices = await navigator.mediaDevices.enumerateDevices();
        const hasCamera = devices.some((d) => d.kind === "videoinput");
        const stream = await navigator.mediaDevices.getUserMedia({ video: hasCamera, audio: true });
        localRef.current = stream;
        setLocalStream(stream);
    };

    // connection banao, apna audio/video usme daalo
    const makePeer = () => {
        const pc = new RTCPeerConnection(ICE);
        pc.onicecandidate = (e) => e.candidate && signal({ type: "ice", candidate: e.candidate });
        pc.ontrack = (e) => setRemoteStream(e.streams[0]);
        localRef.current.getTracks().forEach((t) => pc.addTrack(t, localRef.current));
        pcRef.current = pc;
        return pc;
    };

    // sab band karo
    const cleanup = () => {
        if (pcRef.current) pcRef.current.close();
        pcRef.current = null;
        if (localRef.current) localRef.current.getTracks().forEach((t) => t.stop());
        localRef.current = null;
        iceRef.current = [];
        setLocalStream(null);
        setRemoteStream(null);
        setStatus("idle");
    };

    // ---- Buttons ----
    const start = async () => {
        try {
            await getMedia();
            signal({ type: "ring" });
            setStatus("calling");
        } catch (err) {
            mediaError(err);
        }
    };

    const accept = async () => {
        try {
            await getMedia();
            signal({ type: "accept" });
            setStatus("connected");
        } catch (err) {
            mediaError(err);
            signal({ type: "reject" });
            cleanup();
        }
    };

    const reject = () => {
        signal({ type: "reject" });
        cleanup();
    };

    const hangup = () => {
        signal({ type: "end" });
        cleanup();
    };

    // ---- Samne wale ke signals sunna ----
    useEffect(() => {
        // ruke hue candidates jodna
        const addPendingIce = async () => {
            for (const c of iceRef.current) await pcRef.current.addIceCandidate(c);
            iceRef.current = [];
        };

        return onChat(async (d) => {
            if (d.event !== "call:signal") return;
            if (String(d.patient_id) !== String(patientId) || String(d.doctor_id) !== String(doctorId)) return;

            const s = d.data;
            if (!s || s.from === myRole) return;   // apna hi message ignore

            try {
                // 1. koi call kar raha hai
                if (s.type === "ring") setStatus((prev) => (prev === "idle" ? "incoming" : prev));

                // 2. samne wale ne accept kiya -> main (caller) offer banata hu
                if (s.type === "accept" && localRef.current) {
                    const pc = makePeer();
                    // mere paas camera na ho tab bhi samne wale ka video mile
                    if (!localRef.current.getVideoTracks().length) {
                        pc.addTransceiver("video", { direction: "recvonly" });
                    }
                    const offer = await pc.createOffer();
                    await pc.setLocalDescription(offer);
                    signal({ type: "offer", sdp: offer });
                    setStatus("connected");
                }

                // 3. offer aaya -> main (receiver) answer banata hu
                if (s.type === "offer" && localRef.current) {
                    const pc = makePeer();
                    await pc.setRemoteDescription(s.sdp);
                    await addPendingIce();
                    const answer = await pc.createAnswer();
                    await pc.setLocalDescription(answer);
                    signal({ type: "answer", sdp: answer });
                }

                // 4. answer aaya -> caller ne set kar liya
                if (s.type === "answer" && pcRef.current) {
                    await pcRef.current.setRemoteDescription(s.sdp);
                    await addPendingIce();
                }

                // 5. network ka raasta
                if (s.type === "ice") {
                    if (pcRef.current?.remoteDescription) await pcRef.current.addIceCandidate(s.candidate);
                    else iceRef.current.push(s.candidate);
                }

                // 6. call khatam
                if (s.type === "reject") { toast.info("Call reject ho gayi"); cleanup(); }
                if (s.type === "end") { cleanup(); }
            } catch (err) {
                console.error("Call error:", err);
            }
        });
    }, [doctorId, patientId, myRole]);

    // component hatne par camera band
    useEffect(() => () => {
        if (pcRef.current) pcRef.current.close();
        if (localRef.current) localRef.current.getTracks().forEach((t) => t.stop());
    }, []);

    return (
        <>
            <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={start}
                disabled={!online || status !== "idle"}
                title="Start video call"
            >
                <Video size={16} /> Video call
            </button>

            {status !== "idle" && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-dark bg-opacity-75"
                    style={{ zIndex: 2000 }}
                >
                    {/* Incoming popup */}
                    {status === "incoming" && (
                        <div className="bg-white rounded-4 p-4 text-center">
                            <h5 className="mb-3">Incoming video call</h5>
                            <button className="btn btn-success me-2" onClick={accept}>
                                <Phone size={16} /> Accept
                            </button>
                            <button className="btn btn-danger" onClick={reject}>
                                <PhoneOff size={16} /> Reject
                            </button>
                        </div>
                    )}

                    {/* Calling / Connected */}
                    {status !== "incoming" && (
                        <>
                            <div className="position-relative" style={{ width: "min(90vw, 800px)" }}>
                                {remoteStream ? (
                                    <Stream
                                        stream={remoteStream}
                                        className="w-100 rounded-3 bg-black"
                                        style={{ minHeight: 300 }}
                                    />
                                ) : (
                                    <div className="text-white text-center py-5 fs-5">
                                        {status === "calling" ? "Calling..." : "Connecting..."}
                                    </div>
                                )}
                                {localStream?.getVideoTracks().length > 0 && (
                                    <Stream
                                        stream={localStream}
                                        muted
                                        className="position-absolute bottom-0 end-0 m-2 rounded-3 bg-black"
                                        style={{ width: "25%" }}
                                    />
                                )}
                            </div>
                            <button className="btn btn-danger mt-3" onClick={hangup}>
                                <PhoneOff size={16} /> End call
                            </button>
                        </>
                    )}
                </div>
            )}
        </>
    );
}