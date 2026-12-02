export const STORE_NAME = "BELLA";
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '';

// Diciembre: decoración navideña en toda la página. Poner false el 1 de enero.
export const CHRISTMAS_MODE = true;

export const PROMOS = [
  {
    id: "promo-2990",
    title: "Promo Navideña 2 x $2800",
    label: "Premium",
    description: "Lleva 2 pares por solo $2800. (Un par solo: $1690)",
    price: 2800,
    individualPrice: 1690,
    banner: "https://i.imgur.com/olI6lxq.jpeg",
    video: "https://res.cloudinary.com/nudnxkcm/video/upload/q_auto/v1796168699/Looping_Christmas_promotional_an__9ee895c9.mp4",
    poster: "https://res.cloudinary.com/nudnxkcm/video/upload/so_3,q_auto,w_1280/v1796168699/Looping_Christmas_promotional_an__9ee895c9.jpg"
  },
  {
    id: "importados",
    title: "Importados",
    label: "Importados",
    description: "Calzado importado de alta calidad.",
    price: 0,
    individualPrice: 0,
    banner: "",
    video: "",
    poster: "",
    hideBanner: true
  },
  {
    id: "infantiles",
    title: "Infantiles",
    label: "Infantiles",
    description: "Calzado para los más pequeños.",
    price: 0,
    individualPrice: 0,
    banner: "",
    video: "",
    poster: "",
    hideBanner: true
  }
];

export const FAQ_ITEMS = [
  {
    question: "¿Cómo hago un pedido?",
    answer: "1. Envía foto del o los pares elegidos.\n2. Envía foto de la etiqueta y plantilla de tu calzado actual.\n3. Una vez confirmemos stock, puedes proceder al pago."
  },
  {
    question: "¿Hacen envíos?",
    answer: "Sí, realizamos envíos todos los días a todo el país a través de agencias como DAC, TURIL, COPAY, entre otras."
  },
  {
    question: "¿Son productos originales?",
    answer: "Trabajamos con calzado de primera línea y calidad premium de procedencia brasileña. Son excelentes réplicas, no son productos originales."
  },
  {
    question: "¿Qué talles tienen?",
    answer: "Contamos con talles del 34 al 43 (numeración de Brasil)."
  },
  {
    question: "¿Cómo elijo mi talle?",
    answer: "Para corroborar el talle, necesitamos una foto de la etiqueta de tu calzado actual y una foto de los centímetros de la plantilla. No realizamos cambios, por lo que es vital medir con exactitud."
  },
  {
    question: "¿Cuáles son los medios de pago?",
    answer: "Formas de pago: Transferencia bancaria, depósitos, y Mercado Pago hasta 12 cuotas."
  }
];

export const PRODUCTS = [];

export const URUGUAY_DEPARTMENTS = [
  "Artigas", "Canelones", "Cerro Largo", "Colonia", "Durazno", "Flores", "Florida", 
  "Lavalleja", "Maldonado", "Montevideo", "Paysandú", "Río Negro", "Rivera", 
  "Rocha", "Salto", "San José", "Soriano", "Tacuarembó", "Treinta y Tres"
];

export const SHIPPING_AGENCIES = [
  "DAC", "TURIL", "COPAY", "JOTA TURISMO", "COIT"
];
