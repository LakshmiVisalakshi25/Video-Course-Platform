import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function CatalogPage() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/courses.json")
      .then(res => res.json())
      .then(data => setCourses(data));
  }, []);

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div data-testid="catalog-page">
      <h1>Course Catalog</h1>

      <input
        data-testid="search-input"
        type="text"
        placeholder="Search courses..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div>
        {filteredCourses.map(course => (
          <div
            key={course.id}
            data-testid={`course-card-${course.id}`}
          >
            <h3>{course.title}</h3>
            <p>{course.instructor}</p>

            <Link to={`/courses/${course.id}`}>
              View Course
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
