import founderPortrait from "../assets/founder-photo.jpeg";
import plant1 from "../assets/plant-1.jpeg";
import plant2 from "../assets/plant-2.jpeg";
import plant3 from "../assets/plant-3.jpeg";
import plant5 from "../assets/plant-5.jpeg";
import brownWhiteBoxesPhoto from "../assets/white and brown box.jpeg";

/**
 * Centralized static business details & company profile content for J P Packaging.
 * Update phone, email, GST number, address, working hours, clients, and founder details
 * here and all sections (About Us, Founder, Manufacturing, Contact, and Footer) stay in sync.
 */
export const SITE_DETAILS = {
  company: {
    name: "J P Packaging",
    tagline: "Wrapping the Future",
    profileHeadline:
      "We are at the forefront of innovation and technology to deliver the right packaging solution for your products.",
    summary:
      "Delivering reliable corrugated packaging solutions engineered for safe transit, consistent board strength, and responsive service.",
    aboutDescription:
      "JP Packaging offers a comprehensive, professionalized solution for your trade and manufacturing needs. We provide diverse products tailored to the size and specific requirements of your organization. Our operations leverage semi-automated, state-of-the-art machinery to produce high-quality products and deliver exceptional value to customers, all while upholding environmental integrity.",
    mission:
      'We believe in our dream, which we wish to translate into reality through our perfect and persistent strategies. To make the mission of "Environment free packing" a reality through our humble contribution of world class yet affordable packaging products.',
    corporateStrategies: [
      "Fostering an environment conducive to continuous growth through collaborative teamwork.",
      "Maintaining a consistent focus on environmentally friendly packaging and services.",
      "Ensuring every employee is motivated to exceed customer expectations.",
      "Achieving excellence through unwavering commitment to quality and service.",
    ],
    companyValues: [
      "Delivering quality products to our customers.",
      "Maintaining integrity in all dealings with customers, suppliers, and other stakeholders.",
      "Empowering our team members.",
      "Ensuring safety both inside and outside the plant.",
      "Innovating new packaging designs to reduce the weight of packaging and replace wooden and plastic components.",
    ],
  },

  contact: {
    phone: "+91 9429318206",
    email: "jppackaging21@gmail.com",
    gstNumber: "24AAVFJ6207F1Z9",
    address: "19/A, Shah Industrial Park-2, Lamdapura Road, Manjusar, Savali, Vadodara.",
    workingHours: "Mon - Sat, 9:00 AM - 6:30 PM",
    web3FormsAccessKey: import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || "",
  },

  founder: {
    sectionTag: "FOUNDER & LEADERSHIP",
    heading: "A Message From Our Founder",
    name: "JAINIL PATEL",
    role: "Founder & Managing Director, J P Packaging",
    photo: founderPortrait,
    photoAlt: "Portrait of the Founder of J P Packaging",
    quote:
      "We are at the forefront of innovation and technology to deliver the right packaging solution for your products — making affordable, environment-free packing a reality for every client we serve.",
    bio: "Established with a commitment to dependable industrial supply and environment-responsible converting, J P Packaging pairs hands-on industry experience with semi-automated production lines across every order.",
  },

  facilities: [
    {
      index: "01",
      name: "Corrugation Machine",
      spec: 'Equipped with a 52" heavy-duty corrugation machine.',
    },
    {
      index: "02",
      name: "Paper Cutting Machine",
      spec: 'Features a 55" cutting machine dedicated to precision paper cutting.',
    },
    {
      index: "03",
      name: "Pasting Machine",
      spec: "Our production floor includes pasting machines for efficient assembly.",
    },
    {
      index: "04",
      name: "RS4 Type Machine",
      spec: "A unique machine combining slotting and rotary functions in one unit, adding versatility to manufacturing capabilities.",
    },
    {
      index: "05",
      name: "Single Colour-Printing Machine",
      spec: "Caters to single-color printing needs.",
    },
    {
      index: "06",
      name: "Stitching Machines",
      spec: "Ensures securely fastened boxes.",
    },
  ],

  activeClients: [
    "Bhumi Pharmaceuticals",
    "Asian Life Care",
    "Briyosis Soft Caps Pvt Ltd",
    "Swastik Automation & Control",
    "Kalrav Mart",
    "Atithi Lives",
    "Yovra Global LLP",
    "Neel Sleeves",
    "On Dot Pvt Ltd",
    "Vital Care",
    "N T Plastic LLP",
    "Royal Packers",
    "V K Industries",
    "P K Industries",
    "Multi Prints",
    "Patel Khakhra",
  ],

  plantGallery: [
    {
      src: plant1,
      caption: "Rotary Slotting & Sheet Stacking",
      detail: "Kraft paper reels staged alongside high-output box converting and slotting machinery.",
    },
    {
      src: plant2,
      caption: "Raw Kraft Paper Reels & Roll Feeding",
      detail: "Multi-grade virgin and semi-kraft paper rolls prepared for continuous corrugation.",
    },
    {
      src: plant3,
      caption: "Stacked Finished Corrugated Cartons",
      detail: "Bundled batches inspected and strapped for dispatch to repeat industrial clients.",
    },
    {
      src: plant5,
      caption: '52" Heavy-Duty Corrugation Line',
      detail: "Continuous fluted sheet forming and precision web feeding inside the facility.",
    },
  ],

  productPhotos: {
    brownWhiteBoxes: brownWhiteBoxesPhoto,
  },

  credit: {
    label: "Designed & Developed by Rutvik Patel",
    name: "Rutvik Patel",
    phone: "+919328651342",
    email: "patelrutvik7954@gmail.com",
  },
};
