export const profileData = {
  name: "Nhan Huynh",
  handle: "Hendrichs (@christopherohit)",
  role: "Senior Artificial Intelligence Engineer | AI Researcher",
  affiliation: "FPT Software · M.S. Mathematics & Data Science, UIT VNU-HCM",
  location: "Ho Chi Minh City, Vietnam",
  email: "nhanht.18@grad.uit.edu.vn",
  linkedin: "https://www.linkedin.com/in/nhanht/",
  github: "https://github.com/christopherohit",
  bio: "Senior AI Engineer (POC Lead) and AI Researcher with 6+ years of experience bridging enterprise Generative AI, LLM fine-tuning, and solution architecture with peer-reviewed computer vision and digital human synthesis research. Recipient of the SOMET 2022 Best Paper Award and Top 10 Products in AI Award 2022.",
  highlights: [
    { label: "Peer-Reviewed Papers", value: "4" },
    { label: "SOMET 2022", value: "Best Paper" },
    { label: "AI Award 2022", value: "Top 10" },
    { label: "AI / ML Experience", value: "6+ Years" },
  ],
};

export const educationData = [
  {
    degree: "M.S., Mathematics and Data Science",
    school: "University of Information Technology, VNU-HCM",
    period: "Jul 2023 - Dec 2025",
    location: "Ho Chi Minh City",
    note: "Graduate research in deep learning, computer vision, and generative multimodal synthesis.",
  },
  {
    degree: "B.S., Information Technology (Minor: Computer Science)",
    school: "University of Transport and Communications",
    period: "Aug 2018 - May 2023",
    location: "Ho Chi Minh City",
    note: "GPA: 3.0",
  },
];

export const experienceData = [
  {
    role: "Senior Artificial Intelligence Engineer (POC Lead)",
    company: "FPT Software",
    period: "Jan 2026 - Present",
    location: "Asia (Remote)",
    bullets: [
      "Lead end-to-end proof-of-concept projects for enterprise clients, from discovery and requirements analysis through technical delivery and stakeholder demonstrations.",
      "Design scalable AI/ML and generative-AI solution architectures, defining model, data, infrastructure, integration, and deployment components around client constraints.",
      "Benchmark alternatives and optimize accuracy, latency, cost, reliability, and resource efficiency to define practical paths from POC to production.",
      "Coordinate engineers across workstreams and communicate architectural trade-offs and technical plans to client stakeholders.",
    ],
  },
  {
    role: "Machine Learning Engineer",
    company: "Trusting Social",
    period: "Sep 2024 - Jun 2026",
    location: "Ho Chi Minh City",
    bullets: [
      "Designed advanced prompt-engineering strategies that improved the accuracy and reliability of the COLLIN EVO model.",
      "Fine-tuned LLMs for production tasks including call reflection and post-call compliance, improving output quality and consistency.",
      "Optimized end-to-end latency and operating cost while maintaining production performance and reliability.",
      "Built production dashboards for call monitoring and analysis, and led controlled prompt-structure experiments driving team-wide gains.",
    ],
  },
  {
    role: "Artificial Intelligence Researcher",
    company: "BnK Solutions",
    period: "Jan 2024 - Oct 2024",
    location: "Ho Chi Minh City",
    bullets: [
      "Developed a multimodal recommendation system using LLMs to learn from heterogeneous data sources.",
      "Advanced multilingual talking-head generation for synchronized, photorealistic audiovisual output.",
      "Adapted computer-vision architectures for specialized crowd- and object-counting tasks in challenging environments.",
      "Architected and deployed a real-time retail traffic-analysis service across approximately 369 stores for resource-constrained hardware.",
    ],
  },
  {
    role: "Training Program Development Specialist - AI",
    company: "VTC Academy",
    period: "Jun 2023 - Dec 2023",
    location: "Ho Chi Minh City",
    bullets: [
      "Developed generative-AI applications including a customer-service Q&A chatbot, a Stable Diffusion image tool, and an automated photo-to-video workflow.",
      "Implemented NLP and generative-AI models and built APIs for data retrieval and production integration.",
    ],
  },
  {
    role: "AI Trainee",
    company: "VinBigData",
    period: "Jan 2023 - May 2023",
    location: "Hanoi City",
    bullets: [
      "Selected for the Vingroup AI Engineer Training Program, an intensive curriculum spanning core artificial-intelligence and data-science disciplines.",
    ],
  },
  {
    role: "AI Researcher / AI Software Engineer",
    company: "Ezin Insurtech",
    period: "Jan 2020 - Feb 2022",
    location: "Ho Chi Minh City",
    bullets: [
      "Researched and developed deep-learning and machine-learning models for core insurtech business problems, translating research into production products.",
      "Proposed end-to-end technical solutions, optimized DL/ML models for server-side deployment, and maintained repositories and APIs.",
      "Progressed from Intern to AI Software Engineer to AI Researcher over the engagement.",
    ],
  },
];

export const awardsData = [
  {
    title: "Best Paper Award - S.O.M.E.T Conference 2022",
    year: "2022",
    detail:
      "Recognized at SOMET 2022 for an improved Attention U-Net model for COVID-19 lesion segmentation on chest CT imaging, achieving 99.61% accuracy and 80.43% precision.",
  },
  {
    title: "Top 10 Products in AI Award 2022",
    year: "2022",
    detail:
      "Proposed a car-damage estimation method achieving 97.69% accuracy and delivered automatic damage-area and repair-cost estimation.",
  },
];

export const publicationsData = [
  {
    id: "mapr2026",
    title:
      "Integrating Temporal Supervision and Self-Attention for Audio-Driven Head Synthesis",
    authors:
      "Nhan-Trong Huynh, Nguyen N. D. Tran, Tuan-Anh Huynh, Hien D. Nguyen",
    venue:
      "2026 International Conference on Multimedia Analysis and Pattern Recognition (MAPR), Aug 2026",
    image: "/images/teaser-talking-head.jpg",
    summary:
      "Combines temporal supervision and self-attention mechanisms for synchronized, natural audio-driven talking head synthesis with stable head motion dynamics.",
    links: [
      {
        label: "Code (Hybrid-3DGS)",
        url: "https://github.com/christopherohit/Hybrid-3DGS",
      },
      {
        label: "Project Page",
        url: "https://christopherohit.github.io/Hybrid-3DGS/",
      },
    ],
    bibtex: `@inproceedings{huynh2026temporal,
  title={Integrating Temporal Supervision and Self-Attention for Audio-Driven Head Synthesis},
  author={Huynh, Nhan-Trong and Tran, Nguyen N. D. and Huynh, Tuan-Anh and Nguyen, Hien D.},
  booktitle={2026 International Conference on Multimedia Analysis and Pattern Recognition (MAPR)},
  year={2026}
}`,
  },
  {
    id: "jit2024",
    title:
      "Powering AI-driven car damage identification based on the VeHIDE dataset",
    authors: "Nhan T. Huynh, Dung Hoang, Hien D. Nguyen",
    venue: "Journal of Information and Telecommunication, Jun 2024",
    image: "/images/teaser-car-damage.jpg",
    summary:
      "Benchmarks modern deep-learning detection and segmentation architectures on the VeHIDE vehicle damage dataset to power automated automotive insurance inspection.",
    links: [
      {
        label: "Paper (DOI)",
        url: "https://doi.org/10.1080/24751839.2024.2367387",
      },
      {
        label: "Code (CarInspectionDamage)",
        url: "https://github.com/christopherohit/CarInspectionDamage",
      },
      {
        label: "Project Page",
        url: "https://christopherohit.github.io/CarInspectionDamage/",
      },
    ],
    bibtex: `@article{huynh2024powering,
  title={Powering AI-driven car damage identification based on the VeHIDE dataset},
  author={Huynh, Nhan T. and Hoang, Dung and Nguyen, Hien D.},
  journal={Journal of Information and Telecommunication},
  year={2024},
  doi={10.1080/24751839.2024.2367387}
}`,
  },
  {
    id: "kse2023",
    title:
      "VehiDE Dataset: A new dataset for automatic vehicle damage detection in car insurance",
    authors:
      "Nhan T. Huynh, Nguyen N. D. Tran, Anh T. Huynh, Van-Dung Hoang, Hien D. Nguyen",
    venue:
      "2023 15th International Conference on Knowledge and Systems Engineering (IEEE KSE), Sep 2023",
    image: "/images/teaser-car-damage.jpg",
    summary:
      "Introduces VehiDE, a large-scale automotive damage dataset comprising 13,945 high-resolution images and 32,000+ annotations across 8 damage categories.",
    links: [
      {
        label: "Paper (DOI)",
        url: "https://doi.org/10.1109/KSE59128.2023.10299490",
      },
      {
        label: "Code (KSE-2023)",
        url: "https://github.com/christopherohit/KSE-2023",
      },
    ],
    bibtex: `@inproceedings{huynh2023vehide,
  title={VehiDE Dataset: New dataset for Automatic vehicle damage detection in Car insurance},
  author={Huynh, Nhan T. and Tran, Nguyen N. D. and Huynh, Anh T. and Hoang, Van-Dung and Nguyen, Hien D.},
  booktitle={2023 15th International Conference on Knowledge and Systems Engineering (KSE)},
  year={2023},
  doi={10.1109/KSE59128.2023.10299490}
}`,
  },
  {
    id: "somet2022",
    title:
      "Segmentation on chest CT imaging in COVID-19 based on the improved attention U-Net model",
    authors:
      "Nguyen N. D. Tran, Hien D. Nguyen, Nhan T. Huynh, Nha P. Tran, Linh V. Nguyen",
    venue:
      "SOMET 2022 (IOS Press FAIA Vol. 355, pp. 596-606) · Best Paper Award",
    image: "/images/teaser-covid-unet.jpg",
    summary:
      "Proposes an improved Attention U-Net model integrating multi-scale contextual pooling for COVID-19 lung lesion segmentation on chest CT scans (99.61% accuracy, 80.43% precision).",
    links: [
      {
        label: "Paper (DOI)",
        url: "https://doi.org/10.3233/FAIA220288",
      },
      {
        label: "IOS Press",
        url: "https://ebooks.iospress.nl/volumearticle/60837",
      },
      {
        label: "Code (unet-lung-segmentation)",
        url: "https://github.com/christopherohit/unet-lung-segmentation",
      },
    ],
    bibtex: `@inproceedings{tran2022segmentation,
  title={Segmentation on chest CT imaging in COVID-19 based on the improved attention U-Net model},
  author={Tran, Nguyen N. D. and Nguyen, Hien D. and Huynh, Nhan T. and Tran, Nha P. and Nguyen, Linh V.},
  booktitle={New Trends in Intelligent Software Methodologies, Tools and Techniques (SoMeT)},
  pages={596--606},
  year={2022},
  publisher={IOS Press},
  doi={10.3233/FAIA220288}
}`,
  },
];

export const projectsData = [
  {
    name: "Hybrid-3DGS",
    tag: "3DGS · Talking Head",
    image: "/images/teaser-talking-head.jpg",
    description:
      "High-fidelity, speech-driven talking head synthesis free of visual artifacts using tri-plane encoding and 3D Gaussian Splatting.",
    repo: "https://github.com/christopherohit/Hybrid-3DGS",
    page: "https://christopherohit.github.io/Hybrid-3DGS/",
  },
  {
    name: "CarInspectionDamage",
    tag: "Computer Vision · YOLO",
    image: "/images/teaser-car-damage.jpg",
    description:
      "Automated vehicle damage detection pipeline with blur filtering, corner validation, YOLO detection, and FastAPI inference serving.",
    repo: "https://github.com/christopherohit/CarInspectionDamage",
    page: "https://christopherohit.github.io/CarInspectionDamage/",
  },
  {
    name: "OCR_Extract-Feature-CAD",
    tag: "OCR · CAD · YOLOv10",
    image: "/images/teaser-cad-ocr.jpg",
    description:
      "OCR and geometric feature extraction pipeline for engineering CAD drawings combining YOLOv10, PaddleOCR, and PARSeq.",
    repo: "https://github.com/christopherohit/OCR_Extract-Feature-CAD",
  },
  {
    name: "unet-lung-segmentation",
    tag: "Medical AI · Attention U-Net",
    image: "/images/teaser-covid-unet.jpg",
    description:
      "Chest CT lung preprocessing, augmentation, and mask overlay utilities supporting Attention U-Net COVID-19 lesion segmentation.",
    repo: "https://github.com/christopherohit/unet-lung-segmentation",
  },
  {
    name: "SyncFace",
    tag: "Collapse NeRF · 3DGS",
    image: "/images/teaser-talking-head.jpg",
    description:
      "Hybrid approach combining Collapse NeRF and 3D Gaussian Splatting with emotion and audio conditioning for talking head rendering.",
    repo: "https://github.com/christopherohit/SyncFace",
    page: "https://christopherohit.github.io/SyncFace/",
  },
  {
    name: "Object-Counting-by-Line",
    tag: "Retail CV · YOLOv9",
    image: "/images/teaser-car-damage.jpg",
    description:
      "Line-crossing object tracking and counting inference pipeline built with YOLOv9 and Shapely geometry.",
    repo: "https://github.com/christopherohit/Object-Counting-by-Line",
  },
];

export const skillsData = [
  {
    group: "AI & Generative AI",
    items: [
      "Large Language Models",
      "Prompt Engineering",
      "LLM Fine-tuning",
      "Multimodal AI",
      "Computer Vision",
      "Multilingual NLP",
      "TTS & Talking-Head Generation",
    ],
  },
  {
    group: "Architecture & Delivery",
    items: [
      "Solution Architecture",
      "POC Leadership",
      "API Design & Integration",
      "Model Deployment",
      "Performance & Cost Optimization",
      "CI/CD Automation",
    ],
  },
  {
    group: "Tools & Platforms",
    items: [
      "PyTorch",
      "TensorFlow Lite",
      "OpenCV",
      "Docker",
      "Git",
      "JIRA",
      "Linux",
    ],
  },
];
