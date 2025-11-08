import React, { useEffect, useState } from "react";

const Location = () => {
    const [address, setAddress] = useState("");
    const [error, setError] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        const savedAddress = localStorage.getItem("userLocation");
        if (savedAddress) {
            setAddress(savedAddress);
        } else {
            setShowPopup(true);
        }
    }, []);

    //  GPS location
    const getRealLocation = () => {
        if (!("geolocation" in navigator)) {
            setError("Geolocation not supported by your browser");
            return;
        }

        setLoading(true);
        setError("");

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
                    );
                    const data = await res.json();
                    const fetchedAddress = data.display_name || "Unknown location";
                    setAddress(fetchedAddress);
                    localStorage.setItem("userLocation", fetchedAddress);

                    localStorage.setItem("userCoordinates", JSON.stringify({ latitude, longitude }));
                } catch {
                    setError("Error fetching address");
                } finally {
                    setLoading(false);
                }
            },
            (err) => {
                setLoading(false);
                if (err.code === 1) setError("Permission denied");
                else if (err.code === 2) setError("Position unavailable");
                else if (err.code === 3) setError("Timeout");
                else setError("Unknown error");
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    const handleAllow = () => {
        setShowPopup(false);
        getRealLocation();
    };

    const handleDeny = () => {
        setShowPopup(false);
        setError("Location permission denied by user");
    };

    const handleUpdateLocation = () => {
        getRealLocation();
    };

    return (
        <div
            style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "#0369a1",
                fontSize: "14px",
                maxWidth: "350px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
            }}
        >
            <span style={{ fontSize: "18px" }}>📍</span>

            {loading ? (
                <span>Detecting location...</span>
            ) : error ? (
                <span style={{ color: "red" }}>{error}</span>
            ) : address ? (
                <span title={address}>{address}</span>
            ) : (
                <span>Waiting for permission...</span>
            )}

            {address && !loading && (
                <button
                    onClick={handleUpdateLocation}
                    style={{
                        marginLeft: "10px",
                        backgroundColor: "#0284c7",
                        color: "white",
                        border: "none",
                        padding: "6px 10px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontSize: "12px",
                        transition: "0.2s",
                    }}
                    onMouseOver={(e) => (e.target.style.backgroundColor = "#0369a1")}
                    onMouseOut={(e) => (e.target.style.backgroundColor = "#0284c7")}
                >
                    Update
                </button>
            )}


            {showPopup && (
                <div
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100vw",
                        height: "100vh",
                        background: "rgba(0, 0, 0, 0.45)",
                        backdropFilter: "blur(6px)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        zIndex: 9999,
                        animation: "fadeIn 0.4s ease-in-out",
                    }}
                >
                    <div
                        style={{
                            background: "rgba(255, 255, 255, 0.95)",
                            borderRadius: "18px",
                            padding: "32px 28px",
                            boxShadow: "0 12px 35px rgba(0,0,0,0.2)",
                            width: "90%",
                            maxWidth: "380px",
                            textAlign: "center",
                            animation: "popupScale 0.3s ease",
                        }}
                    >
                        <div style={{ fontSize: "44px", marginBottom: "10px" }}>📍</div>
                        <h3
                            style={{
                                fontSize: "19px",
                                fontWeight: "600",
                                color: "#0f172a",
                                marginBottom: "12px",
                            }}
                        >
                            Allow Live Location Access
                        </h3>
                        <p
                            style={{
                                fontSize: "15px",
                                color: "#475569",
                                margin: "0 auto 28px",
                                lineHeight: "1.6",
                                maxWidth: "300px",
                                textAlign: "center",
                            }}
                        >
                            We use your location to show nearby hotels and services around you.
                            Please allow access to continue.
                        </p>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "center",
                                gap: "14px",
                                flexWrap: "wrap",
                            }}
                        >
                            <button
                                onClick={handleAllow}
                                style={{
                                    backgroundColor: "#0284c7",
                                    color: "white",
                                    border: "none",
                                    padding: "10px 22px",
                                    borderRadius: "10px",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontWeight: "500",
                                }}
                            >
                                Allow
                            </button>
                            <button
                                onClick={handleDeny}
                                style={{
                                    backgroundColor: "#f87171",
                                    color: "white",
                                    border: "none",
                                    padding: "10px 22px",
                                    borderRadius: "10px",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontWeight: "500",
                                }}
                            >
                                Deny
                            </button>
                        </div>
                    </div>

                    <style>{`
                        @keyframes fadeIn {
                            from { opacity: 0; }
                            to { opacity: 1; }
                        }
                        @keyframes popupScale {
                            0% { transform: scale(0.8); opacity: 0; }
                            100% { transform: scale(1); opacity: 1; }
                        }
                    `}</style>
                </div>
            )}
        </div>
    );
};

export default Location;