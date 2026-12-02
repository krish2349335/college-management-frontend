import { useEffect, useState } from "react";
import api from "../../services/api";

const ExamSchedule = () => {

    const [examSchedules, setExamSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


    useEffect(() => {
        fetchExamSchedules();
    }, []);


    const fetchExamSchedules = async () => {

        try {

            setLoading(true);
            setError("");

            const response = await api.get(
                "/exam-schedules/me"
            );

            setExamSchedules(response.data);

        } catch (err) {

            console.error(
                "Error fetching exam schedules:",
                err
            );

            setError(
                "Unable to load exam schedule."
            );

        } finally {

            setLoading(false);
        }
    };


    const handleView = (fileUrl) => {

        if (!fileUrl) {
            alert("Exam schedule file is not available.");
            return;
        }

        window.open(
            `http://localhost:8080${fileUrl}`,
            "_blank"
        );
    };


    if (loading) {

        return (
            <div className="page-container">
                <h2>Exam Schedule</h2>
                <p>Loading exam schedule...</p>
            </div>
        );
    }


    if (error) {

        return (
            <div className="page-container">
                <h2>Exam Schedule</h2>
                <p>{error}</p>
            </div>
        );
    }


    return (

        <div className="page-container">

            <div className="page-header">

                <div>
                    <h1>Exam Schedule</h1>

                    <p>
                        Your official examination schedule
                    </p>
                </div>

            </div>


            {examSchedules.length === 0 ? (

                <div className="empty-state">

                    <h3>
                        No Exam Schedule Available
                    </h3>

                    <p>
                        Your exam schedule has not been
                        uploaded yet.
                    </p>

                </div>

            ) : (

                <div className="exam-schedule-list">

                    {examSchedules.map(
                        (schedule) => (

                            <div
                                className="exam-schedule-card"
                                key={schedule.id}
                            >

                                <div className="exam-info">

                                    <h2>
                                        {schedule.examType}
                                    </h2>

                                    <p>
                                        Branch:{" "}
                                        {schedule.branch?.name}
                                    </p>

                                    <p>
                                        Semester:{" "}
                                        {schedule.semester?.semesterNumber}
                                    </p>

                                    {schedule.uploadedAt && (

                                        <p>
                                            Uploaded:{" "}
                                            {new Date(
                                                schedule.uploadedAt
                                            ).toLocaleString()}
                                        </p>

                                    )}

                                </div>


                                <button
                                    className="exam-view-btn"
                                    onClick={() =>
                                        handleView(
                                            schedule.fileUrl
                                        )
                                    }
                                >
                                    📄 View Exam Schedule
                                </button>

                            </div>

                        )
                    )}

                </div>

            )}

        </div>
    );
};

export default ExamSchedule;