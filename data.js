// =========================================
// DATA.JS - Datos simulados para la aplicación
// =========================================

const AppData = {
    // Cursos del estudiante
    courses: [
        {
            id: 'dwebc',
            name: 'Desarrollo Web (DWEBC)',
            code: 'DWEBC',
            badge: '2º DAM',
            teacher: 'Prof. María García',
            image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
            progress: 75,
            status: 'active',
            tasks: [
                {
                    id: 1,
                    name: 'Práctica React Hooks',
                    dueDate: '2024-12-20',
                    status: 'pending'
                }
            ],
            lastActivity: '2024-12-15',
            description: 'Desarrollo de aplicaciones web con tecnologías modernas'
        },
        {
            id: 'diw',
            name: 'Interfaces (DIW)',
            code: 'DIW',
            badge: '2º DAM',
            teacher: 'Prof. Carlos Ruiz',
            image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80',
            progress: 40,
            status: 'active',
            tasks: [],
            lastActivity: '2024-12-14',
            description: 'Diseño de interfaces web responsivas y accesibles'
        },
        {
            id: 'ingles',
            name: 'Inglés Técnico II',
            code: 'ING2',
            badge: 'Inglés Técnico',
            teacher: 'Prof. Sarah Smith',
            image: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&w=600&q=80',
            progress: 90,
            status: 'active',
            tasks: [],
            lastActivity: '2024-12-16',
            description: 'Inglés técnico aplicado al sector informático'
        },
        {
            id: 'eie',
            name: 'Empresa e Iniciativa',
            code: 'EIE',
            badge: 'EIE',
            teacher: 'Prof. Laura Pons',
            image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80',
            progress: 15,
            status: 'active',
            tasks: [
                {
                    id: 2,
                    name: 'Plan de negocio',
                    dueDate: '2024-12-18',
                    status: 'pending'
                }
            ],
            lastActivity: '2024-12-10',
            description: 'Creación y gestión de empresas'
        },
        {
            id: 'psp',
            name: 'Programación de Servicios',
            code: 'PSP',
            badge: '2º DAM',
            teacher: 'Prof. Juan Martínez',
            image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
            progress: 60,
            status: 'active',
            tasks: [],
            lastActivity: '2024-12-15',
            description: 'Desarrollo de aplicaciones multiproceso y multihilo'
        },
        {
            id: 'pmdm',
            name: 'Programación Multimedia',
            code: 'PMDM',
            badge: '2º DAM',
            teacher: 'Prof. Ana López',
            image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=600&q=80',
            progress: 55,
            status: 'active',
            tasks: [],
            lastActivity: '2024-12-13',
            description: 'Desarrollo de aplicaciones móviles multiplataforma'
        }
    ],

    // Notificaciones
    notifications: [
        {
            id: 1,
            type: 'warning',
            title: 'Tarea próxima a vencer',
            message: 'La práctica de React Hooks vence en 4 días',
            course: 'DWEBC',
            time: 'Hace 2 horas',
            read: false,
            icon: 'fa-clock'
        },
        {
            id: 2,
            type: 'info',
            title: 'Nuevo material disponible',
            message: 'María García ha subido nuevos apuntes',
            course: 'DWEBC',
            time: 'Hace 5 horas',
            read: false,
            icon: 'fa-book'
        },
        {
            id: 3,
            type: 'success',
            title: 'Calificación publicada',
            message: 'Tu examen de Inglés ha sido calificado: 9.5',
            course: 'ING2',
            time: 'Ayer',
            read: false,
            icon: 'fa-graduation-cap'
        },
        {
            id: 4,
            type: 'info',
            title: 'Recordatorio',
            message: 'Clase online de PSP mañana a las 16:00',
            course: 'PSP',
            time: 'Hace 1 día',
            read: true,
            icon: 'fa-video'
        }
    ],

    // Mensajes
    messages: [
        {
            id: 1,
            sender: 'María García',
            senderRole: 'Profesora',
            avatar: 'https://ui-avatars.com/api/?name=Maria+Garcia&background=4A90E2&color=fff',
            subject: 'Dudas sobre la práctica de React',
            preview: 'Hola Alex, he revisado tu consulta sobre los hooks...',
            date: '2024-12-16 10:30',
            read: false,
            course: 'DWEBC',
            fullMessage: 'Hola Alex,\n\nHe revisado tu consulta sobre los hooks de React. Es importante entender que useState y useEffect son fundamentales para el desarrollo moderno.\n\nTe recomiendo que revises la documentación oficial y practiques con ejemplos sencillos antes de abordar la práctica final.\n\n¿Tienes alguna duda específica?\n\nSaludos,\nMaría'
        },
        {
            id: 2,
            sender: 'Carlos Ruiz',
            senderRole: 'Profesor',
            avatar: 'https://ui-avatars.com/api/?name=Carlos+Ruiz&background=2ecc71&color=fff',
            subject: 'Extensión de plazo',
            preview: 'Buenos días, debido a las peticiones recibidas...',
            date: '2024-12-15 14:20',
            read: false,
            course: 'DIW',
            fullMessage: 'Buenos días,\n\nDebido a las peticiones recibidas, he decidido extender el plazo de entrega del proyecto de diseño responsive hasta el próximo viernes 22 de diciembre.\n\nRecordad que la calidad es más importante que la rapidez.\n\nSaludos,\nCarlos'
        },
        {
            id: 3,
            sender: 'Sarah Smith',
            senderRole: 'Profesora',
            avatar: 'https://ui-avatars.com/api/?name=Sarah+Smith&background=f1c40f&color=fff',
            subject: 'Excellent work!',
            preview: 'Hi Alex, I wanted to congratulate you on your last exam...',
            date: '2024-12-14 09:15',
            read: true,
            course: 'ING2',
            fullMessage: 'Hi Alex,\n\nI wanted to congratulate you on your last exam. Your score of 9.5 reflects your dedication and improvement throughout the course.\n\nKeep up the great work!\n\nBest regards,\nSarah'
        }
    ],

    // Eventos del calendario
    calendarEvents: [
        {
            id: 1,
            title: 'Entrega Práctica React',
            course: 'DWEBC',
            type: 'task',
            date: '2024-12-20',
            time: '23:59',
            color: '#4A90E2'
        },
        {
            id: 2,
            title: 'Entrega Plan de Negocio',
            course: 'EIE',
            type: 'task',
            date: '2024-12-18',
            time: '23:59',
            color: '#e74c3c'
        },
        {
            id: 3,
            title: 'Clase online PSP',
            course: 'PSP',
            type: 'class',
            date: '2024-12-17',
            time: '16:00',
            color: '#2ecc71'
        },
        {
            id: 4,
            title: 'Examen DIW',
            course: 'DIW',
            type: 'exam',
            date: '2024-12-22',
            time: '10:00',
            color: '#f1c40f'
        },
        {
            id: 5,
            title: 'Tutoría Individual',
            course: 'DWEBC',
            type: 'meeting',
            date: '2024-12-19',
            time: '12:00',
            color: '#9b59b6'
        },
        {
            id: 6,
            title: 'Examen Final DIW',
            course: 'DIW',
            type: 'exam',
            date: '2025-12-20',
            time: '10:00',
            color: '#f1c40f'
        },
        {
            id: 7,
            title: 'Entrega Proyecto PMDM',
            course: 'PMDM',
            type: 'project',
            date: '2025-12-23',
            time: '23:59',
            color: '#9b59b6'
        }
    ],

    // Calificaciones
    grades: [
        {
            courseId: 'dwebc',
            courseName: 'Desarrollo Web',
            evaluations: [
                { name: 'Práctica 1 - HTML/CSS', grade: 8.5, weight: 10, date: '2024-10-15' },
                { name: 'Práctica 2 - JavaScript', grade: 9.0, weight: 15, date: '2024-11-05' },
                { name: 'Examen Parcial', grade: 7.5, weight: 25, date: '2024-11-20' },
                { name: 'Proyecto React', grade: null, weight: 30, date: '2024-12-20' },
                { name: 'Participación', grade: 9.5, weight: 20, date: 'Continua' }
            ],
            average: 8.3
        },
        {
            courseId: 'diw',
            courseName: 'Interfaces',
            evaluations: [
                { name: 'Diseño Wireframe', grade: 7.0, weight: 20, date: '2024-10-20' },
                { name: 'Proyecto Responsive', grade: null, weight: 40, date: '2024-12-22' },
                { name: 'Prácticas CSS', grade: 8.0, weight: 20, date: '2024-11-10' },
                { name: 'Participación', grade: 9.0, weight: 20, date: 'Continua' }
            ],
            average: 7.5
        },
        {
            courseId: 'ingles',
            courseName: 'Inglés Técnico II',
            evaluations: [
                { name: 'Speaking Test', grade: 9.0, weight: 25, date: '2024-10-25' },
                { name: 'Writing Assignment', grade: 9.5, weight: 25, date: '2024-11-15' },
                { name: 'Final Exam', grade: 9.5, weight: 40, date: '2024-12-10' },
                { name: 'Class Participation', grade: 10, weight: 10, date: 'Continua' }
            ],
            average: 9.5
        }
    ],

    // Archivos
    files: [
        {
            id: 1,
            name: 'Apuntes_React.pdf',
            course: 'DWEBC',
            type: 'pdf',
            size: '2.5 MB',
            uploadDate: '2024-12-01',
            icon: 'fa-file-pdf',
            color: '#e74c3c'
        },
        {
            id: 2,
            name: 'Plantilla_Proyecto.zip',
            course: 'DIW',
            type: 'zip',
            size: '5.2 MB',
            uploadDate: '2024-11-28',
            icon: 'fa-file-zipper',
            color: '#f39c12'
        },
        {
            id: 3,
            name: 'Vocabulario_Tecnico.docx',
            course: 'ING2',
            type: 'docx',
            size: '1.1 MB',
            uploadDate: '2024-11-25',
            icon: 'fa-file-word',
            color: '#3498db'
        },
        {
            id: 4,
            name: 'Plan_Negocio_Ejemplo.pptx',
            course: 'EIE',
            type: 'pptx',
            size: '3.8 MB',
            uploadDate: '2024-12-05',
            icon: 'fa-file-powerpoint',
            color: '#e67e22'
        },
        {
            id: 5,
            name: 'Proyecto_Final.zip',
            course: 'DWEBC',
            type: 'zip',
            size: '12.4 MB',
            uploadDate: '2024-12-14',
            icon: 'fa-file-zipper',
            color: '#f39c12'
        }
    ],

    // Recursos educativos
    resources: [
        {
            id: 1,
            title: 'Documentación React',
            type: 'link',
            url: 'https://react.dev',
            course: 'DWEBC',
            description: 'Documentación oficial de React'
        },
        {
            id: 2,
            title: 'MDN Web Docs',
            type: 'link',
            url: 'https://developer.mozilla.org',
            course: 'DWEBC',
            description: 'Referencia completa de tecnologías web'
        },
        {
            id: 3,
            title: 'Figma Community',
            type: 'link',
            url: 'https://www.figma.com/community',
            course: 'DIW',
            description: 'Recursos de diseño gratuitos'
        }
    ]
};

// Funciones auxiliares para trabajar con los datos
const DataHelpers = {
    // Obtener curso por ID
    getCourseById(id) {
        return AppData.courses.find(course => course.id === id);
    },

    // Obtener tareas pendientes
    getPendingTasks() {
        return AppData.courses
            .flatMap(course => 
                course.tasks.map(task => ({
                    ...task,
                    courseName: course.name,
                    courseCode: course.code
                }))
            )
            .filter(task => task.status === 'pending');
    },

    // Obtener notificaciones no leídas
    getUnreadNotifications() {
        return AppData.notifications.filter(n => !n.read);
    },

    // Obtener mensajes no leídos
    getUnreadMessages() {
        return AppData.messages.filter(m => !m.read);
    },

    // Obtener eventos próximos (7 días)
    getUpcomingEvents(days = 7) {
        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + days);

        return AppData.calendarEvents
            .filter(event => {
                const eventDate = new Date(event.date);
                return eventDate >= today && eventDate <= futureDate;
            })
            .sort((a, b) => new Date(a.date) - new Date(b.date));
    },

    // Filtrar cursos
    filterCourses(filter) {
        switch(filter) {
            case 'active':
                return AppData.courses.filter(c => c.status === 'active');
            case 'completed':
                return AppData.courses.filter(c => c.status === 'completed');
            case 'all':
            default:
                return AppData.courses;
        }
    },

    // Buscar cursos
    searchCourses(query) {
        const lowerQuery = query.toLowerCase();
        return AppData.courses.filter(course => 
            course.name.toLowerCase().includes(lowerQuery) ||
            course.code.toLowerCase().includes(lowerQuery) ||
            course.teacher.toLowerCase().includes(lowerQuery)
        );
    },

    // Formatear fecha
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('es-ES', options);
    },

    // Calcular días hasta una fecha
    daysUntil(dateString) {
        const today = new Date();
        const targetDate = new Date(dateString);
        const diffTime = targetDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    }
};