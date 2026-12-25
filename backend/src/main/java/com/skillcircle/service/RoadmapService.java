package com.skillcircle.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.skillcircle.dto.CourseResourceResponse;
import com.skillcircle.dto.GenerateRoadmapRequest;
import com.skillcircle.dto.MilestoneProjectResponse;
import com.skillcircle.dto.ProjectDeliverableResponse;
import com.skillcircle.dto.RoadmapPhaseResponse;
import com.skillcircle.dto.RoadmapResponse;
import com.skillcircle.entity.Roadmap;
import com.skillcircle.entity.RoadmapCourse;
import com.skillcircle.entity.RoadmapDeliverable;
import com.skillcircle.entity.RoadmapPhase;
import com.skillcircle.entity.User;
import com.skillcircle.repository.RoadmapCourseRepository;
import com.skillcircle.repository.RoadmapRepository;
import com.skillcircle.repository.UserRepository;

@Service
public class RoadmapService {

    private final UserRepository userRepository;
    private final RoadmapRepository roadmapRepository;
    private final RoadmapCourseRepository roadmapCourseRepository;

    public RoadmapService(
            UserRepository userRepository,
            RoadmapRepository roadmapRepository,
            RoadmapCourseRepository roadmapCourseRepository) {
        this.userRepository = userRepository;
        this.roadmapRepository = roadmapRepository;
        this.roadmapCourseRepository = roadmapCourseRepository;
    }

    @Transactional
    public RoadmapResponse generateRoadmap(GenerateRoadmapRequest request) {

        String target = request.getTarget().toLowerCase();
        List<RoadmapPhaseResponse> phases;

        if (target.contains("python")) {
            phases = pythonRoadmap();
        } else if (target.contains("java")) {
            phases = javaRoadmap();
        } else if (target.contains("data analyst")
                || target.contains("data analysis")) {
            phases = dataAnalystRoadmap();
        } else if (target.contains("ai engineer")
                || target.contains("artificial intelligence")) {
            phases = aiEngineerRoadmap();
        } else if (target.contains("salesforce")) {
            phases = salesforceRoadmap();
        } else {
            phases = pythonRoadmap();
        }

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("Please log in to generate and save a roadmap.");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Logged-in user was not found."));

        LocalDateTime now = LocalDateTime.now();
        RoadmapResponse response = new RoadmapResponse();
        response.setId(UUID.randomUUID().toString());
        response.setTitle(request.getTarget() + " Learning Roadmap");
        response.setCategory(request.getTarget());
        response.setSummary("A personalized 12-week learning path for " + request.getTarget());
        response.setLevel(request.getLevel());
        response.setWeeklyHours(request.getWeeklyHours());
        response.setTotalWeeks(12);
        response.setTotalHours(request.getWeeklyHours() * 12);
        response.setPrerequisites(List.of("Basic computer knowledge"));
        response.setSource("curated");
        response.setCreatedAt(now);
        response.setUpdatedAt(now);
        response.setPhases(phases);

        Roadmap roadmapEntity = new Roadmap();
        roadmapEntity.setUser(user);
        roadmapEntity.setTitle(response.getTitle());
        roadmapEntity.setCategory(response.getCategory());
        roadmapEntity.setSummary(response.getSummary());
        roadmapEntity.setLevel(response.getLevel());
        roadmapEntity.setWeeklyHours(response.getWeeklyHours());
        roadmapEntity.setTotalWeeks(response.getTotalWeeks());
        roadmapEntity.setTotalHours(response.getTotalHours());
        roadmapEntity.setPrerequisites(String.join(", ", response.getPrerequisites()));
        roadmapEntity.setSource(response.getSource());

        List<RoadmapPhase> phaseEntities = new ArrayList<>();
        for (RoadmapPhaseResponse phaseResponse : phases) {
            RoadmapPhase phaseEntity = new RoadmapPhase();
            phaseEntity.setRoadmap(roadmapEntity);
            phaseEntity.setPhaseOrder(phaseResponse.getOrder());
            phaseEntity.setTitle(phaseResponse.getTitle());
            phaseEntity.setDurationWeeks(phaseResponse.getDurationWeeks());
            phaseEntity.setObjective(phaseResponse.getObjective());
            phaseEntity.setSkills(String.join(", ", phaseResponse.getSkills()));

            List<RoadmapCourse> courseEntities = new ArrayList<>();
            if (phaseResponse.getCourses() != null) {
                for (CourseResourceResponse courseResponse : phaseResponse.getCourses()) {
                    RoadmapCourse courseEntity = new RoadmapCourse();
                    courseEntity.setPhase(phaseEntity);
                    courseEntity.setTitle(courseResponse.getTitle());
                    courseEntity.setProvider(courseResponse.getProvider());
                    courseEntity.setCreator(courseResponse.getCreator());
                    courseEntity.setFormat(courseResponse.getFormat());
                    courseEntity.setDurationHours(courseResponse.getDurationHours());
                    courseEntity.setDifficulty(courseResponse.getDifficulty());
                    courseEntity.setDescription(courseResponse.getDescription());
                    courseEntity.setUrl(courseResponse.getUrl());
                    courseEntity.setCompleted(courseResponse.getCompleted());
                    courseEntity.setNote(courseResponse.getNote());
                    courseEntities.add(courseEntity);
                }
            }
            phaseEntity.setCourses(courseEntities);

            List<RoadmapDeliverable> deliverableEntities = new ArrayList<>();
            MilestoneProjectResponse project = phaseResponse.getProject();
            if (project != null && project.getDeliverables() != null) {
                for (ProjectDeliverableResponse item : project.getDeliverables()) {
                    RoadmapDeliverable deliverable = new RoadmapDeliverable();
                    deliverable.setPhase(phaseEntity);
                    deliverable.setProjectTitle(project.getTitle());
                    deliverable.setProjectSummary(project.getSummary());
                    deliverable.setText(item.getText());
                    deliverable.setCompleted(item.getDone());
                    deliverableEntities.add(deliverable);
                }
            }
            phaseEntity.setDeliverables(deliverableEntities);
            phaseEntities.add(phaseEntity);
        }

        roadmapEntity.setPhases(phaseEntities);
        Roadmap savedRoadmap = roadmapRepository.save(roadmapEntity);
        response.setId(savedRoadmap.getId().toString());
        response.setCreatedAt(savedRoadmap.getCreatedAt());
        response.setUpdatedAt(savedRoadmap.getUpdatedAt());

        return response;
    }

    // PYTHON DEVELOPER ROADMAP
    private List<RoadmapPhaseResponse> pythonRoadmap() {

        return List.of(
                createPhase(
                        "Python Fundamentals", 1, 2,
                        "Learn Python programming basics.",
                        List.of("Syntax", "Variables", "Data Types",
                                "Loops", "Functions"),
                        "Python Calculator",
                        List.of("Practice Python programs",
                                "Build a calculator",
                                "Solve basic coding problems"),
                        List.of(
                                course("Python Tutorial", "W3Schools",
                                        "Online Tutorial", 8, "Beginner",
                                        "Learn Python basics and programming concepts.",
                                        "https://www.w3schools.com/python/"),
                                course("Python Tutorial", "Python.org",
                                        "Official Documentation", 8, "Beginner",
                                        "Learn Python through official documentation.",
                                        "https://docs.python.org/3/tutorial/"),
                                course("Python for Everybody", "YouTube",
                                        "YouTube Video", 10, "Beginner",
                                        "Learn Python programming from the basics.",
                                        "https://www.youtube.com/watch?v=8DvywoWv6fI")
                        )
                ),
                createPhase(
                        "Object-Oriented Programming", 2, 2,
                        "Understand object-oriented programming in Python.",
                        List.of("Classes", "Objects", "Inheritance",
                                "Polymorphism", "Encapsulation"),
                        "Library Management System",
                        List.of("Create classes and objects",
                                "Implement inheritance",
                                "Build a library management program"),
                        List.of(
                                course("Python Classes", "Python.org",
                                        "Official Documentation", 5, "Beginner",
                                        "Understand Python classes and objects.",
                                        "https://docs.python.org/3/tutorial/classes.html"),
                                course("Python OOP", "W3Schools",
                                        "Online Tutorial", 5, "Beginner",
                                        "Practice object-oriented programming.",
                                        "https://www.w3schools.com/python/python_classes.asp"),
                                course("Python OOP Tutorial", "Real Python",
                                        "Online Tutorial", 5, "Intermediate",
                                        "Explore object-oriented Python concepts.",
                                        "https://realpython.com/python3-object-oriented-programming/")
                        )
                ),
                createPhase(
                        "Data Structures and Database", 3, 3,
                        "Learn data structures and database operations.",
                        List.of("Lists", "Tuples", "Dictionaries",
                                "Sets", "SQL", "MySQL"),
                        "Student Database Application",
                        List.of("Practice Python collections",
                                "Create database tables",
                                "Connect Python with MySQL"),
                        List.of(
                                course("Python Data Structures", "Python.org",
                                        "Official Documentation", 6, "Beginner",
                                        "Learn lists, tuples, dictionaries and sets.",
                                        "https://docs.python.org/3/tutorial/datastructures.html"),
                                course("SQL Tutorial", "W3Schools",
                                        "Online Tutorial", 6, "Beginner",
                                        "Learn SQL queries and database operations.",
                                        "https://www.w3schools.com/sql/"),
                                course("MySQL Documentation", "MySQL",
                                        "Official Documentation", 5, "Beginner",
                                        "Explore MySQL database concepts.",
                                        "https://dev.mysql.com/doc/")
                        )
                ),
                createPhase(
                        "Backend Development", 4, 3,
                        "Develop backend applications using Python.",
                        List.of("Flask", "Django", "REST APIs",
                                "HTTP", "Authentication"),
                        "Task Management API",
                        List.of("Create a backend application",
                                "Build REST API endpoints",
                                "Connect the application to a database"),
                        List.of(
                                course("Django Documentation", "Django",
                                        "Official Documentation", 8, "Intermediate",
                                        "Learn Django application development.",
                                        "https://docs.djangoproject.com/en/stable/"),
                                course("Flask Documentation", "Flask",
                                        "Official Documentation", 5, "Beginner",
                                        "Build web applications using Flask.",
                                        "https://flask.palletsprojects.com/"),
                                course("FastAPI Tutorial", "FastAPI",
                                        "Official Documentation", 6, "Intermediate",
                                        "Learn how to build APIs using FastAPI.",
                                        "https://fastapi.tiangolo.com/tutorial/")
                        )
                ),
                createPhase(
                        "Python Projects and Deployment", 5, 2,
                        "Build and deploy practical Python applications.",
                        List.of("Git", "Testing", "Deployment",
                                "Debugging", "Project Development"),
                        "Python Full Stack Application",
                        List.of("Build a complete application",
                                "Test application features",
                                "Deploy the application"),
                        List.of(
                                course("Git Documentation", "Git",
                                        "Official Documentation", 3, "Beginner",
                                        "Learn version control using Git.",
                                        "https://git-scm.com/doc"),
                                course("Python Testing", "Python.org",
                                        "Official Documentation", 3, "Intermediate",
                                        "Learn Python testing with unittest.",
                                        "https://docs.python.org/3/library/unittest.html"),
                                course("Python Packaging", "Python.org",
                                        "Official Documentation", 3, "Intermediate",
                                        "Learn Python packaging and distribution.",
                                        "https://packaging.python.org/")
                        )
                )
        );
    }

    // JAVA DEVELOPER ROADMAP
    private List<RoadmapPhaseResponse> javaRoadmap() {

        return List.of(
                createPhase(
                        "Java Fundamentals", 1, 2,
                        "Learn Java programming fundamentals.",
                        List.of("Syntax", "Variables", "Loops",
                                "Arrays", "Methods"),
                        "Java Calculator",
                        List.of("Write Java programs",
                                "Build a calculator",
                                "Practice coding problems"),
                        List.of(
                                course("Java Tutorial", "W3Schools",
                                        "Online Tutorial", 8, "Beginner",
                                        "Learn Java fundamentals.",
                                        "https://www.w3schools.com/java/"),
                                course("Java Tutorials", "Oracle",
                                        "Official Documentation", 8, "Beginner",
                                        "Study Java language fundamentals.",
                                        "https://docs.oracle.com/javase/tutorial/"),
                                course("Java Programming", "MOOC.fi",
                                        "Free Online Course", 10, "Beginner",
                                        "Practice Java programming.",
                                        "https://java-programming.mooc.fi/")
                        )
                ),
                createPhase(
                        "OOP and Collections", 2, 2,
                        "Learn object-oriented programming and collections.",
                        List.of("Classes", "Objects", "Inheritance",
                                "Polymorphism", "Collections"),
                        "Employee Management System",
                        List.of("Create Java classes",
                                "Implement inheritance",
                                "Practice collection operations"),
                        List.of(
                                course("Java Classes", "Oracle",
                                        "Official Documentation", 5, "Beginner",
                                        "Learn classes and objects.",
                                        "https://docs.oracle.com/javase/tutorial/java/javaOO/"),
                                course("Java Collections", "Oracle",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn Java collection framework.",
                                        "https://docs.oracle.com/javase/tutorial/collections/"),
                                course("Java Collections Tutorial", "W3Schools",
                                        "Online Tutorial", 5, "Intermediate",
                                        "Practice Java collections.",
                                        "https://www.w3schools.com/java/java_arraylist.asp")
                        )
                ),
                createPhase(
                        "SQL and Database", 3, 3,
                        "Learn database concepts and SQL.",
                        List.of("SQL", "MySQL", "Joins",
                                "CRUD", "JDBC"),
                        "Student Management Database",
                        List.of("Create MySQL tables",
                                "Write SQL queries",
                                "Connect Java with MySQL"),
                        List.of(
                                course("SQL Tutorial", "W3Schools",
                                        "Online Tutorial", 6, "Beginner",
                                        "Learn SQL and database operations.",
                                        "https://www.w3schools.com/sql/"),
                                course("MySQL Documentation", "MySQL",
                                        "Official Documentation", 5, "Beginner",
                                        "Learn MySQL database concepts.",
                                        "https://dev.mysql.com/doc/"),
                                course("JDBC Basics", "Oracle",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn Java database connectivity.",
                                        "https://docs.oracle.com/javase/tutorial/jdbc/")
                        )
                ),
                createPhase(
                        "Spring Boot Development", 4, 3,
                        "Build backend applications using Spring Boot.",
                        List.of("Spring Boot", "REST APIs",
                                "Spring Data JPA", "Hibernate"),
                        "Employee Management API",
                        List.of("Create Spring Boot project",
                                "Build REST endpoints",
                                "Connect MySQL database"),
                        List.of(
                                course("Spring REST Guide", "Spring",
                                        "Official Guide", 5, "Beginner",
                                        "Create RESTful web services.",
                                        "https://spring.io/guides/gs/rest-service/"),
                                course("Spring Boot Documentation", "Spring",
                                        "Official Documentation", 8, "Intermediate",
                                        "Explore Spring Boot development.",
                                        "https://docs.spring.io/spring-boot/index.html"),
                                course("Spring Data JPA", "Spring",
                                        "Official Guide", 5, "Intermediate",
                                        "Learn database access using Spring Data JPA.",
                                        "https://spring.io/guides/gs/accessing-data-jpa/")
                        )
                ),
                createPhase(
                        "Java Projects and Integration", 5, 2,
                        "Build and integrate a Java application.",
                        List.of("REST API Integration", "Testing",
                                "Git", "Authentication", "Deployment"),
                        "Full Stack Job Portal",
                        List.of("Integrate frontend and backend",
                                "Implement authentication",
                                "Test application features"),
                        List.of(
                                course("Git Documentation", "Git",
                                        "Official Documentation", 3, "Beginner",
                                        "Learn Git version control.",
                                        "https://git-scm.com/doc"),
                                course("JUnit 5 User Guide", "JUnit",
                                        "Official Documentation", 4, "Intermediate",
                                        "Learn Java unit testing.",
                                        "https://junit.org/junit5/docs/current/user-guide/"),
                                course("Spring Security", "Spring",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn application security.",
                                        "https://docs.spring.io/spring-security/reference/")
                        )
                )
        );
    }

    // DATA ANALYST ROADMAP
    private List<RoadmapPhaseResponse> dataAnalystRoadmap() {

        return List.of(
                createPhase(
                        "Excel Fundamentals", 1, 2,
                        "Learn spreadsheet operations and data handling.",
                        List.of("Excel", "Formulas", "Functions",
                                "Sorting", "Filtering"),
                        "Student Performance Analysis",
                        List.of("Create a spreadsheet",
                                "Use Excel formulas",
                                "Analyze sample data"),
                        List.of(
                                course("Excel Training", "Microsoft",
                                        "Official Training", 8, "Beginner",
                                        "Learn Excel basics and spreadsheet operations.",
                                        "https://support.microsoft.com/en-us/excel"),
                                course("Excel Tutorial", "GCFGlobal",
                                        "Online Tutorial", 6, "Beginner",
                                        "Practice Excel formulas and functions.",
                                        "https://edu.gcfglobal.org/en/excel/"),
                                course("Excel Tutorial", "W3Schools",
                                        "Online Tutorial", 5, "Beginner",
                                        "Learn spreadsheet concepts.",
                                        "https://www.w3schools.com/")
                        )
                ),
                createPhase(
                        "SQL and Database Analysis", 2, 2,
                        "Retrieve and analyze data using SQL.",
                        List.of("SQL", "SELECT", "JOIN",
                                "GROUP BY", "Subqueries"),
                        "Sales Database Analysis",
                        List.of("Create SQL queries",
                                "Analyze sales records",
                                "Prepare summary reports"),
                        List.of(
                                course("SQL Tutorial", "W3Schools",
                                        "Online Tutorial", 8, "Beginner",
                                        "Learn SQL queries and filters.",
                                        "https://www.w3schools.com/sql/"),
                                course("SQLBolt", "SQLBolt",
                                        "Interactive Lessons", 5, "Beginner",
                                        "Practice SQL through interactive exercises.",
                                        "https://sqlbolt.com/"),
                                course("MySQL Documentation", "MySQL",
                                        "Official Documentation", 5, "Intermediate",
                                        "Explore relational databases.",
                                        "https://dev.mysql.com/doc/")
                        )
                ),
                createPhase(
                        "Python for Data Analysis", 3, 3,
                        "Use Python libraries for data analysis.",
                        List.of("Python", "Pandas", "NumPy",
                                "Data Cleaning", "DataFrames"),
                        "Data Cleaning Project",
                        List.of("Load a dataset",
                                "Clean missing values",
                                "Analyze data using Pandas"),
                        List.of(
                                course("Python Tutorial", "Python.org",
                                        "Official Documentation", 6, "Beginner",
                                        "Learn Python programming.",
                                        "https://docs.python.org/3/tutorial/"),
                                course("Pandas Getting Started", "Pandas",
                                        "Official Documentation", 6, "Intermediate",
                                        "Learn data analysis using Pandas.",
                                        "https://pandas.pydata.org/docs/getting_started/"),
                                course("NumPy Tutorials", "NumPy",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn numerical computing.",
                                        "https://numpy.org/learn/")
                        )
                ),
                createPhase(
                        "Statistics and Visualization", 4, 3,
                        "Understand statistics and data visualization.",
                        List.of("Statistics", "Probability",
                                "Matplotlib", "Seaborn", "Charts"),
                        "Data Visualization Dashboard",
                        List.of("Calculate statistical measures",
                                "Create charts",
                                "Interpret visualizations"),
                        List.of(
                                course("Statistics", "Khan Academy",
                                        "Free Online Lessons", 8, "Beginner",
                                        "Learn statistics and probability.",
                                        "https://www.khanacademy.org/math/statistics-probability"),
                                course("Matplotlib Tutorials", "Matplotlib",
                                        "Official Documentation", 5, "Intermediate",
                                        "Create data visualizations.",
                                        "https://matplotlib.org/stable/tutorials/"),
                                course("Seaborn Tutorials", "Seaborn",
                                        "Official Documentation", 5, "Intermediate",
                                        "Visualize data using Seaborn.",
                                        "https://seaborn.pydata.org/tutorial.html")
                        )
                ),
                createPhase(
                        "Power BI and Projects", 5, 2,
                        "Build interactive dashboards and reports.",
                        List.of("Power BI", "Dashboards",
                                "DAX", "Reports", "Data Storytelling"),
                        "Business Intelligence Dashboard",
                        List.of("Import a dataset",
                                "Create dashboard visuals",
                                "Prepare an analytical report"),
                        List.of(
                                course("Power BI Learning", "Microsoft",
                                        "Official Learning", 8, "Beginner",
                                        "Learn Power BI and dashboard creation.",
                                        "https://learn.microsoft.com/en-us/power-bi/"),
                                course("Power BI Guided Learning", "Microsoft",
                                        "Official Training", 5, "Beginner",
                                        "Practice Power BI concepts.",
                                        "https://learn.microsoft.com/en-us/training/powerplatform/power-bi/"),
                                course("Git Documentation", "Git",
                                        "Official Documentation", 3, "Beginner",
                                        "Learn version control for projects.",
                                        "https://git-scm.com/doc")
                        )
                )
        );
    }

    // AI ENGINEER ROADMAP
    private List<RoadmapPhaseResponse> aiEngineerRoadmap() {

        return List.of(
                createPhase(
                        "Python and Programming", 1, 2,
                        "Learn Python programming for AI development.",
                        List.of("Python", "Functions", "OOP",
                                "Data Structures", "NumPy"),
                        "Python Programming Project",
                        List.of("Write Python programs",
                                "Practice data structures",
                                "Build a small application"),
                        List.of(
                                course("Python Tutorial", "Python.org",
                                        "Official Documentation", 8, "Beginner",
                                        "Learn Python programming.",
                                        "https://docs.python.org/3/tutorial/"),
                                course("Python Tutorial", "W3Schools",
                                        "Online Tutorial", 6, "Beginner",
                                        "Practice Python basics.",
                                        "https://www.w3schools.com/python/"),
                                course("NumPy Learn", "NumPy",
                                        "Official Resources", 5, "Beginner",
                                        "Learn numerical computing with NumPy.",
                                        "https://numpy.org/learn/")
                        )
                ),
                createPhase(
                        "Mathematics and Data Processing", 2, 2,
                        "Understand mathematical foundations of AI.",
                        List.of("Linear Algebra", "Probability",
                                "Statistics", "Pandas", "NumPy"),
                        "Exploratory Data Analysis",
                        List.of("Study basic statistics",
                                "Process a dataset",
                                "Perform exploratory analysis"),
                        List.of(
                                course("Linear Algebra", "Khan Academy",
                                        "Free Online Lessons", 6, "Beginner",
                                        "Study linear algebra fundamentals.",
                                        "https://www.khanacademy.org/math/linear-algebra"),
                                course("Statistics", "Khan Academy",
                                        "Free Online Lessons", 6, "Beginner",
                                        "Learn statistics and probability.",
                                        "https://www.khanacademy.org/math/statistics-probability"),
                                course("Pandas Getting Started", "Pandas",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn data processing using Pandas.",
                                        "https://pandas.pydata.org/docs/getting_started/")
                        )
                ),
                createPhase(
                        "Machine Learning", 3, 3,
                        "Learn machine learning algorithms.",
                        List.of("Regression", "Classification",
                                "Clustering", "Scikit-learn", "Evaluation"),
                        "Student Performance Prediction",
                        List.of("Prepare training data",
                                "Train a machine learning model",
                                "Evaluate model performance"),
                        List.of(
                                course("Machine Learning", "Google",
                                        "Free Learning Resources", 8, "Beginner",
                                        "Understand machine learning concepts.",
                                        "https://developers.google.com/machine-learning"),
                                course("Scikit-learn Tutorials", "Scikit-learn",
                                        "Official Documentation", 8, "Intermediate",
                                        "Build machine learning models.",
                                        "https://scikit-learn.org/stable/tutorial/index.html"),
                                course("Machine Learning Specialization", "Coursera",
                                        "Course Information", 8, "Beginner",
                                        "Review machine learning course content and access options.",
                                        "https://www.coursera.org/specializations/machine-learning-introduction")
                        )
                ),
                createPhase(
                        "Deep Learning and Neural Networks", 4, 3,
                        "Understand neural networks and deep learning.",
                        List.of("Neural Networks", "TensorFlow",
                                "Keras", "CNN", "Model Training"),
                        "Image Classification Project",
                        List.of("Understand neural networks",
                                "Train a classification model",
                                "Evaluate predictions"),
                        List.of(
                                course("TensorFlow Tutorials", "TensorFlow",
                                        "Official Tutorials", 8, "Intermediate",
                                        "Learn deep learning using TensorFlow.",
                                        "https://www.tensorflow.org/tutorials"),
                                course("Keras Guides", "Keras",
                                        "Official Documentation", 6, "Intermediate",
                                        "Build neural networks using Keras.",
                                        "https://keras.io/guides/"),
                                course("Deep Learning", "Google",
                                        "Free Learning Resources", 5, "Intermediate",
                                        "Explore deep learning concepts.",
                                        "https://developers.google.com/machine-learning")
                        )
                ),
                createPhase(
                        "AI Projects and Deployment", 5, 2,
                        "Build and deploy an AI application.",
                        List.of("Model Deployment", "APIs",
                                "Testing", "Git", "AI Applications"),
                        "AI Prediction Application",
                        List.of("Build an AI application",
                                "Create prediction API",
                                "Test the application"),
                        List.of(
                                course("FastAPI Tutorial", "FastAPI",
                                        "Official Documentation", 5, "Intermediate",
                                        "Create APIs for machine learning applications.",
                                        "https://fastapi.tiangolo.com/tutorial/"),
                                course("Git Documentation", "Git",
                                        "Official Documentation", 3, "Beginner",
                                        "Learn version control.",
                                        "https://git-scm.com/doc"),
                                course("Streamlit Documentation", "Streamlit",
                                        "Official Documentation", 5, "Beginner",
                                        "Build interactive AI application interfaces.",
                                        "https://docs.streamlit.io/")
                        )
                )
        );
    }

    // SALESFORCE DEVELOPER ROADMAP
    private List<RoadmapPhaseResponse> salesforceRoadmap() {

        return List.of(
                createPhase(
                        "Salesforce Fundamentals", 1, 2,
                        "Understand Salesforce platform fundamentals.",
                        List.of("CRM", "Objects", "Fields",
                                "Records", "Relationships"),
                        "Student Management CRM",
                        List.of("Explore Salesforce objects",
                                "Create custom fields",
                                "Build object relationships"),
                        List.of(
                                course("Salesforce Platform Basics", "Trailhead",
                                        "Free Learning Module", 5, "Beginner",
                                        "Understand the Salesforce platform.",
                                        "https://trailhead.salesforce.com/content/learn/modules/platform_basics"),
                                course("Salesforce Admin Beginner", "Trailhead",
                                        "Free Learning Resources", 5, "Beginner",
                                        "Learn Salesforce administration basics.",
                                        "https://trailhead.salesforce.com/"),
                                course("Salesforce Documentation", "Salesforce",
                                        "Official Documentation", 5, "Beginner",
                                        "Explore Salesforce platform documentation.",
                                        "https://developer.salesforce.com/docs")
                        )
                ),
                createPhase(
                        "Salesforce Administration", 2, 2,
                        "Learn Salesforce configuration and administration.",
                        List.of("Profiles", "Permission Sets",
                                "Page Layouts", "Validation Rules", "Flows"),
                        "Employee Administration Application",
                        List.of("Configure profiles",
                                "Create validation rules",
                                "Build record-triggered flows"),
                        List.of(
                                course("Admin Beginner", "Trailhead",
                                        "Free Learning Module", 6, "Beginner",
                                        "Learn user management and administration.",
                                        "https://trailhead.salesforce.com/"),
                                course("Flow Builder", "Trailhead",
                                        "Free Learning Resources", 6, "Intermediate",
                                        "Learn automation using Salesforce Flow.",
                                        "https://trailhead.salesforce.com/content/learn/modules/flow-basics"),
                                course("Salesforce Admin Documentation", "Salesforce",
                                        "Official Documentation", 5, "Intermediate",
                                        "Explore administration features.",
                                        "https://help.salesforce.com/")
                        )
                ),
                createPhase(
                        "Apex Programming and SOQL", 3, 3,
                        "Learn Salesforce backend programming.",
                        List.of("Apex", "Triggers", "SOQL",
                                "SOSL", "DML", "Collections"),
                        "Account Management Automation",
                        List.of("Write Apex classes",
                                "Create Apex triggers",
                                "Practice SOQL queries"),
                        List.of(
                                course("Apex Basics", "Trailhead",
                                        "Free Learning Module", 6, "Beginner",
                                        "Learn Apex programming fundamentals.",
                                        "https://trailhead.salesforce.com/content/learn/modules/apex_database"),
                                course("Apex Developer Guide", "Salesforce",
                                        "Official Documentation", 8, "Intermediate",
                                        "Understand Apex programming concepts.",
                                        "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/"),
                                course("SOQL and SOSL", "Salesforce",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn Salesforce query languages.",
                                        "https://developer.salesforce.com/docs/atlas.en-us.soql_sosl.meta/soql_sosl/")
                        )
                ),
                createPhase(
                        "Lightning Web Components", 4, 3,
                        "Build Salesforce user interfaces using LWC.",
                        List.of("LWC", "JavaScript", "Decorators",
                                "Lightning Data Service", "Events"),
                        "Customer Management Interface",
                        List.of("Create LWC components",
                                "Implement component communication",
                                "Connect components to Salesforce data"),
                        List.of(
                                course("LWC Basics", "Trailhead",
                                        "Free Learning Resources", 6, "Beginner",
                                        "Learn Lightning Web Components.",
                                        "https://trailhead.salesforce.com/content/learn/modules/lightning-web-components-basics"),
                                course("LWC Documentation", "Salesforce",
                                        "Official Documentation", 8, "Intermediate",
                                        "Explore Lightning Web Components.",
                                        "https://developer.salesforce.com/docs/platform/lwc/overview"),
                                course("LWC Recipes", "Salesforce",
                                        "Official GitHub Examples", 5, "Intermediate",
                                        "Practice LWC with example applications.",
                                        "https://github.com/trailheadapps/lwc-recipes")
                        )
                ),
                createPhase(
                        "Integration and Salesforce Project", 5, 2,
                        "Build and integrate Salesforce applications.",
                        List.of("REST API", "Callouts", "Testing",
                                "Asynchronous Apex", "Deployment"),
                        "Procurement and Vendor Management System",
                        List.of("Build application features",
                                "Implement API integration",
                                "Test Apex and application functionality"),
                        List.of(
                                course("Apex Integration Services", "Salesforce",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn Salesforce integration concepts.",
                                        "https://developer.salesforce.com/docs/atlas.en-us.integration_patterns_and_practices.meta/integration_patterns_and_practices/"),
                                course("Apex Testing", "Salesforce",
                                        "Official Documentation", 5, "Intermediate",
                                        "Learn Apex test classes and testing.",
                                        "https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/apex_testing.htm"),
                                course("Trailhead", "Salesforce",
                                        "Free Learning Resources", 5, "Intermediate",
                                        "Practice Salesforce development skills.",
                                        "https://trailhead.salesforce.com/")
                        )
                )
        );
    }

    // COMMON PHASE CREATION METHOD
    private RoadmapPhaseResponse createPhase(
            String title,
            int order,
            int durationWeeks,
            String objective,
            List<String> skills,
            String projectTitle,
            List<String> tasks,
            List<CourseResourceResponse> courses) {

        RoadmapPhaseResponse phase = new RoadmapPhaseResponse();

        phase.setId(UUID.randomUUID().toString());
        phase.setOrder(order);
        phase.setTitle(title);
        phase.setDurationWeeks(durationWeeks);
        phase.setObjective(objective);
        phase.setSkills(skills);

        MilestoneProjectResponse project =
                new MilestoneProjectResponse();

        project.setTitle(projectTitle);
        project.setSummary(
                "Practical project to apply learned skills."
        );

        List<ProjectDeliverableResponse> deliverables =
                tasks.stream().map(task -> {

                    ProjectDeliverableResponse item =
                            new ProjectDeliverableResponse();

                    item.setId(UUID.randomUUID().toString());
                    item.setText(task);
                    item.setDone(false);

                    return item;

                }).toList();

        project.setDeliverables(deliverables);

        phase.setProject(project);
        phase.setCourses(courses);

        return phase;
    }

    // MAP RESOURCE SOURCES TO THE PROVIDER CATEGORIES USED BY THE FRONTEND.
    private String normalizeProvider(String provider, String url) {
        String source = provider == null ? "" : provider.toLowerCase();
        String link = url == null ? "" : url.toLowerCase();

        if (link.contains("youtube.com") || link.contains("youtu.be")
                || source.contains("youtube")) {
            return "YouTube";
        }
        if (link.contains("freecodecamp.org") || source.contains("freecodecamp")) {
            return "freeCodeCamp";
        }
        if (link.contains("nptel.ac.in") || source.contains("nptel")) {
            return "NPTEL";
        }
        if (link.contains("trailhead.salesforce.com") || source.contains("trailhead")) {
            return "Trailhead";
        }
        return "Official Docs";
    }

    // COMMON COURSE CREATION METHOD
    private CourseResourceResponse course(
            String title,
            String provider,
            String format,
            double durationHours,
            String difficulty,
            String description,
            String url) {

        CourseResourceResponse resource =
                new CourseResourceResponse();

        resource.setId(UUID.randomUUID().toString());
        resource.setTitle(title);
        String normalizedProvider = normalizeProvider(provider, url);
        resource.setProvider(normalizedProvider);
        resource.setCreator(provider);
        resource.setFormat(format);
        resource.setDurationHours(durationHours);
        resource.setDifficulty(difficulty);
        resource.setDescription(description);
        resource.setUrl(url);
        resource.setCompleted(false);
        resource.setNote("");

        return resource;
    }

    // UPDATE COURSE COMPLETION FOR THE LOGGED-IN USER
    @Transactional
    public void updateCourseCompletion(Long courseId, Boolean completed) {
        User user = getLoggedInUser();
        RoadmapCourse course = roadmapCourseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found."));

        if (!Objects.equals(course.getPhase().getRoadmap().getUser().getId(), user.getId())) {
            throw new IllegalArgumentException("Course not found.");
        }

        course.setCompleted(completed);
    }

    // UPDATE COURSE NOTE FOR THE LOGGED-IN USER
    @Transactional
    public void updateCourseNote(Long courseId, String note) {
        User user = getLoggedInUser();
        RoadmapCourse course = roadmapCourseRepository.findById(courseId)
                .orElseThrow(() -> new IllegalArgumentException("Course not found."));

        if (!Objects.equals(course.getPhase().getRoadmap().getUser().getId(), user.getId())) {
            throw new IllegalArgumentException("Course not found.");
        }

        course.setNote(note);
    }

    // RETRIEVE ALL ROADMAPS BELONGING TO THE LOGGED-IN USER
    @Transactional(readOnly = true)
    public List<RoadmapResponse> getMyRoadmaps() {

        User user = getLoggedInUser();

        return roadmapRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapRoadmapToResponse)
                .toList();
    }

    // RETRIEVE ONE ROADMAP, ONLY IF IT BELONGS TO THE LOGGED-IN USER
    @Transactional(readOnly = true)
    public RoadmapResponse getRoadmapById(Long roadmapId) {

        User user = getLoggedInUser();

        Roadmap roadmap = roadmapRepository.findById(roadmapId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Roadmap not found."));

        if (!Objects.equals(roadmap.getUser().getId(), user.getId())) {
            // Do not reveal whether another user's roadmap exists.
            throw new IllegalArgumentException("Roadmap not found.");
        }

        return mapRoadmapToResponse(roadmap);
    }

    private User getLoggedInUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("Please log in first.");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() ->
                        new IllegalStateException("Logged-in user was not found."));
    }

    // CONVERT A DATABASE ROADMAP ENTITY INTO THE FRONTEND RESPONSE DTO
    private RoadmapResponse mapRoadmapToResponse(Roadmap roadmap) {

        RoadmapResponse response = new RoadmapResponse();

        response.setId(roadmap.getId().toString());
        response.setTitle(roadmap.getTitle());
        response.setCategory(roadmap.getCategory());
        response.setSummary(roadmap.getSummary());
        response.setLevel(roadmap.getLevel());
        response.setWeeklyHours(roadmap.getWeeklyHours());
        response.setTotalWeeks(roadmap.getTotalWeeks());
        response.setTotalHours(roadmap.getTotalHours());
        response.setPrerequisites(splitValues(roadmap.getPrerequisites()));
        response.setSource(roadmap.getSource());
        response.setCreatedAt(roadmap.getCreatedAt());
        response.setUpdatedAt(roadmap.getUpdatedAt());

        List<RoadmapPhaseResponse> phaseResponses = roadmap.getPhases()
                .stream()
                .sorted(Comparator.comparing(
                        RoadmapPhase::getPhaseOrder,
                        Comparator.nullsLast(Comparator.naturalOrder())))
                .map(this::mapPhaseToResponse)
                .toList();

        response.setPhases(phaseResponses);
        return response;
    }

    private RoadmapPhaseResponse mapPhaseToResponse(RoadmapPhase phase) {

        RoadmapPhaseResponse response = new RoadmapPhaseResponse();

        response.setId(phase.getId().toString());
        response.setOrder(phase.getPhaseOrder());
        response.setTitle(phase.getTitle());
        response.setDurationWeeks(phase.getDurationWeeks());
        response.setObjective(phase.getObjective());
        response.setSkills(splitValues(phase.getSkills()));

        List<CourseResourceResponse> courses = phase.getCourses()
                .stream()
                .map(course -> {
                    CourseResourceResponse item = new CourseResourceResponse();
                    item.setId(course.getId().toString());
                    item.setTitle(course.getTitle());
                    item.setProvider(course.getProvider());
                    item.setCreator(course.getCreator());
                    item.setFormat(course.getFormat());
                    item.setDurationHours(course.getDurationHours());
                    item.setDifficulty(course.getDifficulty());
                    item.setDescription(course.getDescription());
                    item.setUrl(course.getUrl());
                    item.setCompleted(course.getCompleted());
                    item.setNote(course.getNote());
                    return item;
                })
                .toList();

        response.setCourses(courses);

        if (phase.getDeliverables() != null && !phase.getDeliverables().isEmpty()) {

            RoadmapDeliverable first = phase.getDeliverables().get(0);
            MilestoneProjectResponse project = new MilestoneProjectResponse();
            project.setTitle(first.getProjectTitle());
            project.setSummary(first.getProjectSummary());

            List<ProjectDeliverableResponse> deliverables = phase.getDeliverables()
                    .stream()
                    .map(deliverable -> {
                        ProjectDeliverableResponse item =
                                new ProjectDeliverableResponse();
                        item.setId(deliverable.getId().toString());
                        item.setText(deliverable.getText());
                        item.setDone(deliverable.getCompleted());
                        return item;
                    })
                    .toList();

            project.setDeliverables(deliverables);
            response.setProject(project);
        }

        return response;
    }

    private List<String> splitValues(String value) {

        if (value == null || value.isBlank()) {
            return List.of();
        }

        return Arrays.stream(value.split(","))
                .map(String::trim)
                .filter(item -> !item.isEmpty())
                .toList();
    }

}
