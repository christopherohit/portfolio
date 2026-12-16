export const profileData = {
  name: "Nhan Huynh",
  handle: "Hendrichs (@christopherohit)",
  role: "Senior Artificial Intelligence Engineer (POC Lead) | AI Researcher",
  affiliation: "FPT Software · M.S. Mathematics & Data Science, UIT VNU-HCM",
  location: "Ho Chi Minh City, Vietnam",
  email: "nhanht.18@grad.uit.edu.vn",
  linkedin: "https://www.linkedin.com/in/nhanht/",
  github: "https://github.com/christopherohit",
  kaggle: "https://www.kaggle.com/hendrichscullen",
  avatar: "/images/avatar.jpg",
  bio: "Senior Artificial Intelligence Engineer (POC Lead) and AI Researcher with 6+ years of experience turning Generative AI, LLM fine-tuning, 3D Gaussian Splatting, and Computer Vision research into scalable enterprise systems. Recipient of the SOMET 2022 Best Paper Award and Top 10 Products in AI Award 2022, and creator of AI4E.",
  highlights: [
    {label: "Peer-Reviewed Papers", value: "4"},
    {label: "SOMET 2022", value: "Best Paper"},
    {label: "AI Award 2022", value: "Top 10"},
    {label: "Interactive AI4E", value: "35+ Viz"}
  ]
};

export const researchPillars = [
  {
    title: "Enterprise GenAI & POC Architecture",
    detail:
      "Designing scalable AI/ML architectures, benchmarking latency/cost trade-offs, and guiding client POCs to production at FPT Software."
  },
  {
    title: "LLM Fine-Tuning & Evaluation",
    detail:
      "Controlled prompt experimentation, call reflection and compliance fine-tuning, and production monitoring for COLLIN EVO at Trusting Social."
  },
  {
    title: "3DGS & Talking-Head Synthesis",
    detail:
      "Speech-driven digital humans combining tri-plane Collapse NeRF, temporal supervision, self-attention, and 3D Gaussian Splatting (MAPR 2026)."
  },
  {
    title: "Vision, Medical AI & Open Education",
    detail:
      "Automated car damage inspection (VehiDE), chest CT segmentation (SOMET '22), edge retail analytics (~369 stores), and open teaching via AI4E."
  }
];

export const ai4eFeature = {
  id: "ai4e-platform",
  name: "AI4E — Học AI qua Trực quan hóa Tương tác",
  subtitle:
    "Open Community Knowledge Platform · Interactive AI / ML / 3DGS & LLM Explainers",
  summary:
    "A community-driven Vietnamese interactive learning platform created to make AI concepts intuitive by letting learners see models work in real time. Covers foundational ML, Computer Vision, NLP/Transformers, and Generative Models across 35+ live interactive visualizations and 91 structured topics.",
  liveUrl: "https://christopherohit.github.io/ai4e/",
  repoUrl: "https://github.com/christopherohit/ai4e",
  metrics: [
    "35+ Interactive Visualizations",
    "91 Topics",
    "Astro + Native Viz"
  ],
  bibtex: `@misc{huynh2026ai4e,
  title={AI4E: Interactive Visual Learning Platform for Artificial Intelligence},
  author={Huynh, Nhan T.},
  year={2026},
  howpublished={\\url{https://christopherohit.github.io/ai4e/}},
  note={Open-source community knowledge initiative}
}`
};

export const educationData = [
  {
    degree: "M.S., Mathematics and Data Science",
    school: "University of Information Technology, VNU-HCM",
    period: "Jul 2023 - Dec 2025",
    location: "Ho Chi Minh City",
    note: "Graduate research in deep learning, computer vision, medical imaging, and generative multimodal synthesis."
  },
  {
    degree: "B.S., Information Technology (Minor: Computer Science)",
    school: "University of Transport and Communications",
    period: "Aug 2018 - May 2023",
    location: "Ho Chi Minh City",
    note: "GPA: 3.0 · Algorithms, software architecture, and applied machine learning."
  }
];

export const experienceData = [
  {
    role: "Senior Artificial Intelligence Engineer (POC Lead)",
    company: "FPT Software",
    period: "Jan 2026 - Present",
    location: "Asia (Remote)",
    tags: [
      "Solution Architecture",
      "POC Leadership",
      "GenAI",
      "Production Delivery"
    ],
    bullets: [
      "Lead end-to-end proof-of-concept projects for enterprise clients, from discovery and requirements analysis through technical delivery and stakeholder demonstrations.",
      "Design scalable AI/ML and generative-AI solution architectures around each client's business and technical constraints.",
      "Benchmark alternatives and optimize accuracy, latency, cost, reliability, and resource efficiency from POC to production.",
      "Coordinate engineers across workstreams and communicate architectural trade-offs and technical plans to client stakeholders."
    ]
  },
  {
    role: "Machine Learning Engineer",
    company: "Trusting Social",
    period: "Sep 2024 - Jun 2026",
    location: "Ho Chi Minh City",
    tags: ["LLMs", "Fine-Tuning", "Prompt Engineering", "Latency Optimization"],
    bullets: [
      "Designed advanced prompt-engineering strategies that improved the accuracy and reliability of the COLLIN EVO model.",
      "Fine-tuned LLMs for production tasks including call reflection and post-call compliance, improving output quality and consistency.",
      "Optimized end-to-end latency and operating cost while maintaining production performance and reliability.",
      "Built production dashboards for call monitoring and led controlled prompt-structure experiments driving team-wide gains."
    ]
  },
  {
    role: "Artificial Intelligence Researcher",
    company: "BnK Solutions",
    period: "Jan 2024 - Oct 2024",
    location: "Ho Chi Minh City",
    tags: [
      "Multimodal LLMs",
      "Talking-Head Synthesis",
      "Crowd Counting",
      "Edge CV"
    ],
    bullets: [
      "Developed a multimodal recommendation system using LLMs to learn from heterogeneous data sources.",
      "Advanced multilingual talking-head generation for synchronized, photorealistic audiovisual output.",
      "Adapted computer-vision architectures for specialized crowd- and object-counting tasks and deployed a real-time retail traffic-analysis service across ~369 stores."
    ]
  },
  {
    role: "Training Program Development Specialist - AI",
    company: "VTC Academy",
    period: "Jun 2023 - Dec 2023",
    location: "Ho Chi Minh City",
    tags: ["Generative AI", "Stable Diffusion", "NLP APIs", "AI Curriculum"],
    bullets: [
      "Developed generative-AI applications including a customer-service Q&A chatbot, a Stable Diffusion image tool, and an automated photo-to-video workflow.",
      "Implemented NLP and generative-AI models and built APIs for data retrieval and production integration."
    ]
  },
  {
    role: "AI Trainee",
    company: "VinBigData",
    period: "Jan 2023 - May 2023",
    location: "Hanoi City",
    tags: ["Vingroup AI Program", "Deep Learning", "Data Science"],
    bullets: [
      "Selected for the Vingroup AI Engineer Training Program spanning core artificial-intelligence and data-science disciplines."
    ]
  },
  {
    role: "AI Researcher / AI Software Engineer",
    company: "Ezin Insurtech",
    period: "Jan 2020 - Feb 2022",
    location: "Ho Chi Minh City",
    tags: ["Computer Vision", "VehiDE", "PyTorch", "Server Deployment"],
    bullets: [
      "Researched and developed deep-learning and machine-learning models for core business problems, translating research into production products.",
      "Proposed end-to-end solutions, optimized DL/ML models for server-side deployment, and progressed from Intern to AI Software Engineer to AI Researcher."
    ]
  }
];

export const awardsData = [
  {
    title: "Best Paper Award - S.O.M.E.T Conference 2022",
    year: "2022",
    metric: "99.61% Accuracy · 80.43% Precision",
    detail:
      "Recognized at SOMET 2022 for an improved Attention U-Net model for COVID-19 lesion segmentation on chest CT imaging."
  },
  {
    title: "Top 10 Products in AI Award 2022",
    year: "2022",
    metric: "97.69% Accuracy",
    detail:
      "Proposed a car-damage estimation method delivering automatic damage-area and repair-cost estimation for automotive insurance."
  }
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
        url: "https://github.com/christopherohit/Hybrid-3DGS"
      },
      {
        label: "Project Page",
        url: "https://christopherohit.github.io/Hybrid-3DGS/"
      }
    ],
    bibtex: `@inproceedings{huynh2026temporal,
  title={Integrating Temporal Supervision and Self-Attention for Audio-Driven Head Synthesis},
  author={Huynh, Nhan-Trong and Tran, Nguyen N. D. and Huynh, Tuan-Anh and Nguyen, Hien D.},
  booktitle={2026 International Conference on Multimedia Analysis and Pattern Recognition (MAPR)},
  year={2026}
}`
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
        url: "https://doi.org/10.1080/24751839.2024.2367387"
      },
      {
        label: "Code (CarInspectionDamage)",
        url: "https://github.com/christopherohit/CarInspectionDamage"
      },
      {
        label: "Kaggle Dataset v2.0 (10.0/10)",
        url: "https://www.kaggle.com/datasets/hendrichscullen/vehide-dataset-automatic-vehicle-damage-detection"
      },
      {
        label: "Project Page",
        url: "https://christopherohit.github.io/CarInspectionDamage/"
      }
    ],
    bibtex: `@article{huynh2024powering,
  title={Powering AI-driven car damage identification based on the VeHIDE dataset},
  author={Huynh, Nhan T. and Hoang, Dung and Nguyen, Hien D.},
  journal={Journal of Information and Telecommunication},
  year={2024},
  doi={10.1080/24751839.2024.2367387}
}`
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
        url: "https://doi.org/10.1109/KSE59128.2023.10299490"
      },
      {
        label: "Code (KSE-2023)",
        url: "https://github.com/christopherohit/KSE-2023"
      },
      {
        label: "Kaggle Dataset v2.0 (10.0/10)",
        url: "https://www.kaggle.com/datasets/hendrichscullen/vehide-dataset-automatic-vehicle-damage-detection"
      },
      {
        label: "YOLO11s-Seg Baseline",
        url: "https://www.kaggle.com/code/hendrichscullen/vehide-v2-complete-eda-coco-masks-yolo11-seg-b"
      }
    ],
    bibtex: `@inproceedings{huynh2023vehide,
  title={VehiDE Dataset: New dataset for Automatic vehicle damage detection in Car insurance},
  author={Huynh, Nhan T. and Tran, Nguyen N. D. and Huynh, Anh T. and Hoang, Van-Dung and Nguyen, Hien D.},
  booktitle={2023 15th International Conference on Knowledge and Systems Engineering (KSE)},
  year={2023},
  doi={10.1109/KSE59128.2023.10299490}
}`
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
      {label: "Paper (DOI)", url: "https://doi.org/10.3233/FAIA220288"},
      {
        label: "IOS Press",
        url: "https://ebooks.iospress.nl/volumearticle/60837"
      },
      {
        label: "Code (unet-lung-segmentation)",
        url: "https://github.com/christopherohit/unet-lung-segmentation"
      }
    ],
    bibtex: `@inproceedings{tran2022segmentation,
  title={Segmentation on chest CT imaging in COVID-19 based on the improved attention U-Net model},
  author={Tran, Nguyen N. D. and Nguyen, Hien D. and Huynh, Nhan T. and Tran, Nha P. and Nguyen, Linh V.},
  booktitle={New Trends in Intelligent Software Methodologies, Tools and Techniques (SoMeT)},
  pages={596--606},
  year={2022},
  publisher={IOS Press},
  doi={10.3233/FAIA220288}
}`
  }
];

export const projectsData = [
  {
    name: "Kaggle Grandmaster Lab — Datasets & Benchmarks",
    category: "LLM & Education",
    tag: "Kaggle · VehiDE v2 · LLM Forensics · C++20",
    image: "/images/teaser-car-damage.jpg",
    description:
      "Public GitHub ↔ Kaggle mirror uniting 5 perfect 10.00/10 Kaggle Datasets & 5 verified Public Notebooks across VehiDE v2.0, Name That LLM Forensics, Santa 2026 C++20, Google QCC Quantum Verifier Atlas, and PLE/GGA Agent Harness Benchmarks.",
    repo: "https://github.com/christopherohit/kaggle-grandmaster-lab",
    page: "https://www.kaggle.com/hendrichscullen"
  },
  {
    name: "GitTimeline — Live Commit Choreography",
    category: "LLM & Education",
    tag: "Canvas2D · GitHub REST · Web Audio",
    image: "/images/teaser-cad-ocr.jpg",
    description:
      "Standalone full-viewport web app that turns any public GitHub repository URL into an animated DAG performance with curved branches, merge rings, and narrative milestones.",
    repo: "https://github.com/christopherohit/gittimeline",
    page: "https://christopherohit.github.io/gittimeline/"
  },
  {
    name: "AI4E — Interactive AI Learning",
    category: "LLM & Education",
    tag: "Astro · Community Platform",
    image: "/images/teaser-cad-ocr.jpg",
    description:
      "Open community blog & interactive AI visualization platform featuring 35+ live explainers across ML, CV, Transformers, and 3DGS.",
    repo: "https://github.com/christopherohit/ai4e",
    page: "https://christopherohit.github.io/ai4e/"
  },
  {
    name: "Hybrid-3DGS",
    category: "3DGS & Audio",
    tag: "3DGS · Talking Head",
    image: "/images/teaser-talking-head.jpg",
    description:
      "High-fidelity, speech-driven talking head synthesis free of visual artifacts using tri-plane encoding and 3D Gaussian Splatting.",
    repo: "https://github.com/christopherohit/Hybrid-3DGS",
    page: "https://christopherohit.github.io/Hybrid-3DGS/"
  },
  {
    name: "CarInspectionDamage",
    category: "Computer Vision",
    tag: "Computer Vision · YOLO",
    image: "/images/teaser-car-damage.jpg",
    description:
      "Automated vehicle damage detection pipeline with blur filtering, corner validation, YOLO detection, and FastAPI inference serving.",
    repo: "https://github.com/christopherohit/CarInspectionDamage",
    page: "https://christopherohit.github.io/CarInspectionDamage/"
  },
  {
    name: "OCR_Extract-Feature-CAD",
    category: "Computer Vision",
    tag: "OCR · CAD · YOLOv10",
    image: "/images/teaser-cad-ocr.jpg",
    description:
      "OCR and geometric feature extraction pipeline for engineering CAD drawings combining YOLOv10, PaddleOCR, and PARSeq.",
    repo: "https://github.com/christopherohit/OCR_Extract-Feature-CAD"
  },
  {
    name: "unet-lung-segmentation",
    category: "Computer Vision",
    tag: "Medical AI · Attention U-Net",
    image: "/images/teaser-covid-unet.jpg",
    description:
      "Chest CT lung preprocessing, augmentation, and mask overlay utilities supporting Attention U-Net COVID-19 lesion segmentation.",
    repo: "https://github.com/christopherohit/unet-lung-segmentation"
  },
  {
    name: "SyncFace",
    category: "3DGS & Audio",
    tag: "Collapse NeRF · 3DGS",
    image: "/images/teaser-talking-head.jpg",
    description:
      "Hybrid approach combining Collapse NeRF and 3D Gaussian Splatting with emotion and audio conditioning for talking head rendering.",
    repo: "https://github.com/christopherohit/SyncFace",
    page: "https://christopherohit.github.io/SyncFace/"
  },
  {
    name: "Object-Counting-by-Line",
    category: "Computer Vision",
    tag: "Retail CV · YOLOv9",
    image: "/images/teaser-car-damage.jpg",
    description:
      "Line-crossing object tracking and counting inference pipeline built with YOLOv9 and Shapely geometry.",
    repo: "https://github.com/christopherohit/Object-Counting-by-Line"
  },
  {
    name: "Voice-Clone-TTS",
    category: "3DGS & Audio",
    tag: "Speech · StyleTTS & HiFi-GAN",
    image: "/images/teaser-talking-head.jpg",
    description:
      "Neural text-to-speech and voice cloning pipeline built on StyleTTS and HiFi-GAN with CUDA/Docker workflows.",
    repo: "https://github.com/christopherohit/Voice-Clone-TTS"
  },
  {
    name: "pairtalk-research-landscape",
    category: "3DGS & Audio",
    tag: "Facial Motion · Reproducibility",
    image: "/images/teaser-talking-head.jpg",
    description:
      "Reproducible research landscape, benchmarks, and architecture notes for paired talking-head personalization.",
    repo: "https://github.com/christopherohit/pairtalk-research-landscape"
  }
];

export const ossContributionsData = [
  {
    repo: "jesdga95/basalt",
    ref: "PR #2642 · PR #2660 · PR #2760",
    status: "3 PRs Merged",
    summary:
      "Paused hidden-tab Web Console redraws (#2642), eliminated _watch_client busy-spin via selectors.DefaultSelector (#2660), and split wide-window BF16/Q8 window_gemm k8 across 4 column warps on Blackwell sm_120 (#2760).",
    url: "https://github.com/jesdga95/basalt/pull/2760",
    tags: ["CUDA", "Python", "Systems"]
  },
  {
    repo: "Lynpoint/CyberVerse",
    ref: "Issue #63 · PR #64",
    status: "Merged",
    summary:
      "Diagnosed and fixed multimodal image message formatting in LiteLLMPlugin before calling litellm.acompletion(), verified with unit tests.",
    url: "https://github.com/Lynpoint/CyberVerse/pull/64",
    tags: ["Python", "LiteLLM", "Multimodal"]
  },
  {
    repo: "huggingface/peft",
    ref: "Issue #4290 · PR #4330 → #4333",
    status: "Root-Cause Adopted",
    summary:
      "Diagnosed transformers v5 weight conversion no-op for pre-4.52 Qwen2-VL/Qwen2.5-VL LoRA checkpoints; base_model.named_modules() target-key fix adopted into upstream PR #4333.",
    url: "https://github.com/huggingface/peft/issues/4290",
    tags: ["PyTorch", "Transformers v5", "LoRA"]
  },
  {
    repo: "vllm-project/vllm",
    ref: "PR #74081",
    status: "Open PR",
    summary:
      "Contributed serving-path optimization and regression verification to the vLLM high-throughput LLM inference engine.",
    url: "https://github.com/vllm-project/vllm/pull/74081",
    tags: ["vLLM", "LLM Serving", "Latency"]
  },
  {
    repo: "sgl-project/sglang",
    ref: "PR #57757 · Fixes #57729",
    status: "Open PR (Under Review)",
    summary:
      "Guarded negative SWA slots, eliminated 32-bit offset overflow and Triton constexpr(1) compilation issues for single-KV-head (TP=8) shuffle_5d_cache kernels, and added strided/single-head regression tests.",
    url: "https://github.com/sgl-project/sglang/pull/57757",
    tags: ["SGLang", "Triton", "KV Cache"]
  }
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
      "TTS & Talking-Head Generation"
    ]
  },
  {
    group: "Architecture & Delivery",
    items: [
      "Solution Architecture",
      "POC Leadership",
      "API Design & Integration",
      "Model Deployment",
      "Performance & Cost Optimization",
      "CI/CD Automation"
    ]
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
      "Linux"
    ]
  }
];
