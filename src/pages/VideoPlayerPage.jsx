import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function VideoPlayerPage() {
  const { courseId, lessonId } = useParams();
  const [course, setCourse] = useState(null);
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");

  const videoRef = useRef(null);
  const intervalRef = useRef(null);

  const progressKey = `progress-${courseId}-${lessonId}`;
  const notesKey = `notes-${courseId}-${lessonId}`;

  // ✅ FIX 1: Correct fetch
  useEffect(() => {
    fetch(`/api/course_${courseId}.json`)
      .then(res => res.json())
      .then(data => setCourse(data));
  }, [courseId]);

  // Load saved notes
  useEffect(() => {
    const savedNotes = localStorage.getItem(notesKey);
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }
  }, [notesKey]);

  // Resume playback from saved progress
  useEffect(() => {
    const savedTime = localStorage.getItem(progressKey);
    const initialTime = savedTime ? Number(savedTime) : 0;

    window.getInitialPlaybackTime = () => initialTime;

    if (videoRef.current) {
      videoRef.current.currentTime = initialTime;
    }
  }, [progressKey]);

  // Save progress every 5 seconds
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const startTracking = () => {
      if (intervalRef.current) return;
      intervalRef.current = setInterval(() => {
        localStorage.setItem(progressKey, Math.floor(video.currentTime));
      }, 5000);
    };

    const stopTracking = () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };

    video.addEventListener("play", startTracking);
    video.addEventListener("pause", stopTracking);
    video.addEventListener("ended", stopTracking);

    return () => {
      stopTracking();
      video.removeEventListener("play", startTracking);
      video.removeEventListener("pause", stopTracking);
      video.removeEventListener("ended", stopTracking);
    };
  }, [progressKey, course]);

  // ✅ FIX 2 & 3: Keyboard shortcuts + global contract
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const togglePlay = () => {
      if (video.paused) video.play();
      else video.pause();
    };

    const toggleMute = () => {
      video.muted = !video.muted;
    };

    const handleKeyDown = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
      if (e.key.toLowerCase() === "m") {
        toggleMute();
      }
    };

    // ✅ ATTACH GLOBAL OBJECT
    window.videoPlayer = {
      togglePlay,
      toggleMute,
      isPlaying: () => !video.paused,
      isMuted: () => video.muted
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [course]); // 🔑 wait until video exists

  if (!course) return <div>Loading...</div>;

  const currentLesson = course.lessons.find(
    lesson => lesson.id.toString() === lessonId
  );

  // Add note
  const addNote = () => {
    if (!noteText.trim()) return;

    const newNote = {
      time: Math.floor(videoRef.current.currentTime),
      text: noteText
    };

    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    localStorage.setItem(notesKey, JSON.stringify(updatedNotes));
    setNoteText("");
  };

  return (
    <div data-testid="video-player-page">
      <div data-testid="video-player-container">
        <video
          ref={videoRef}
          src={currentLesson.video_url}
          controls
          width="600"
        />
      </div>

      <aside>
        <h3>Lessons</h3>
        <ul>
          {course.lessons.map(lesson => (
            <li
              key={lesson.id}
              data-testid={
                lesson.id.toString() === lessonId
                  ? "current-lesson-item"
                  : undefined
              }
            >
              <Link to={`/courses/${courseId}/lessons/${lesson.id}`}>
                {lesson.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <section>
        <h3>Notes</h3>

        <input
          data-testid="note-input"
          type="text"
          value={noteText}
          onChange={e => setNoteText(e.target.value)}
        />

        <button
          data-testid="add-note-button"
          onClick={addNote}
        >
          Add Note
        </button>

        <ul data-testid="notes-list">
          {notes.map((note, index) => (
            <li key={index}>
              <strong>{note.time}s:</strong> {note.text}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
