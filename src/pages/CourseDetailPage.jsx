import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

export default function CourseDetailPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [completion, setCompletion] = useState(0);

  // Fetch course details
  useEffect(() => {
    fetch(`/api/course_${courseId}.json`)
      .then(res => res.json())
      .then(data => setCourse(data));
  }, [courseId]);

  // Calculate completion percentage
  useEffect(() => {
    if (!course) return;

    const TOTAL_DURATION = 60;
    const COMPLETE_THRESHOLD = TOTAL_DURATION * 0.95; // 57s

    let completedLessons = 0;

    course.lessons.forEach(lesson => {
      const key = `progress-${courseId}-${lesson.id}`;
      const progress = Number(localStorage.getItem(key));

      if (progress >= COMPLETE_THRESHOLD) {
        completedLessons++;
      }
    });

    const percent =
      (completedLessons / course.lessons.length) * 100;

    setCompletion(percent);
  }, [course, courseId]);

  // Global certificate function (for verification)
  useEffect(() => {
    window.generateCertificate = (courseTitle, studentName) => {
      console.log(
        `Certificate generated for ${studentName} - ${courseTitle}`
      );
    };
  }, []);

  if (!course) return <div>Loading...</div>;

  return (
    <div data-testid="course-detail-page">
      <h1 data-testid="course-title">{course.title}</h1>
      <p>{course.description}</p>

      <p>
        <strong>Completion:</strong> {completion}%
      </p>

      <h3>Lessons</h3>
      <ul>
        {course.lessons.map(lesson => (
          <li key={lesson.id}>
            <Link
              to={`/courses/${courseId}/lessons/${lesson.id}`}
              data-testid={`lesson-link-${lesson.id}`}
            >
              {lesson.title}
            </Link>
          </li>
        ))}
      </ul>

      {completion === 100 && (
        <button
          data-testid="generate-certificate-button"
          onClick={() =>
            window.generateCertificate(
              course.title,
              "Test User"
            )
          }
        >
          Generate Certificate
        </button>
      )}
    </div>
  );
}
