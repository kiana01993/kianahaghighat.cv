/**
 * Structured architectural, BIM & academic dataset for kianahaghighat.cv.
 * Edit this file to update publications, projects, credentials, or profile links.
 */

window.SITE_DATA = {
  profile: {
    name: "Kiana Haghighatnejad Chobari",
    shortName: "Kiana Haghighatnejad",
    role: "Architectural Designer, BIM Designer & Building Energy Researcher",
    affiliation: "STUDIO SARTORI PIAZZI srl · Bolzano, Italy",
    location: "Bolzano, Italy",
    coordinates: "46.4983° N, 11.3548° E",
    /* XOR-masked contact vault — decoded in memory only upon trusted user interaction */
    contactVault: {
      eSeed: 73,
      e: [34, 51, 10, 18, 236, 176, 199, 161, 182, 138, 154, 99, 125, 71, 67, 38, 60, 0, 26, 232, 221, 201, 210, 177, 136, 158, 45, 119, 74, 91],
      pSeed: 91,
      p: [115, 71, 78, 183, 182, 144, 242, 229, 214, 212, 51, 34, 30, 24, 125, 107, 91, 68],
      phSeed: 107,
      ph: [64, 79, 180, 173, 152, 245, 231, 214, 202, 48, 36, 22, 15]
    },
    cvPdf: "assets/Kiana_Haghighatnejad_Chobari_CV.pdf",
    links: {
      googleScholar: "https://scholar.google.com/citations?user=KO6U308AAAAJ&hl=en&oi=ao",
      orcid: "https://orcid.org/0000-0002-3742-3539",
      linkedin: "https://www.linkedin.com/in/kiana-haghighat-nejad-/",
      politoThesis: "https://webthesis.biblio.polito.it/32612/",
      lcaCertSummer: "https://academy.oneclicklca.com/certificates/qfcsjkoubc",
      lcaCertEpd: "https://academy.oneclicklca.com/certificates/pqlyuc31up",
      bookPassive: "https://opac.nlai.ir/opac-prod/bibliographic/8689219",
      bookCfd: "https://opac.nlai.ir/opac-prod/bibliographic/8693142"
    }
  },

  projects: [
    {
      links: [
        { label: "Politecnico di Torino Thesis", url: "https://webthesis.biblio.polito.it/32612/" }
      ]
    },
    {
      links: [
        { label: "LinkedIn Profile", url: "https://www.linkedin.com/in/kiana-haghighat-nejad-/" }
      ]
    },
    {
      links: [
        { label: "Energy Reports (Q1)", url: "https://doi.org/10.1016/j.egyr.2026.109044" }
      ]
    },
    {
      links: []
    },
    {
      links: [
        { label: "Energy and Buildings (Q1)", url: "https://doi.org/10.1016/j.enbuild.2020.110707" },
        { label: "Buildings (Q1)", url: "https://doi.org/10.3390/buildings13112840" }
      ]
    },
    {
      links: [
        { label: "LCA Summer School Certificate", url: "https://academy.oneclicklca.com/certificates/qfcsjkoubc" },
        { label: "EPD Bootcamp Certificate", url: "https://academy.oneclicklca.com/certificates/pqlyuc31up" }
      ]
    }
  ],

  publications: {
    journals: [
      {
        id: "j-buildenv-2026",
        authors: "K. Haghighatnejad Chobari, et al.",
        title: "A data-driven multi-objective optimization of building energy consumption, indoor discomfort, and CO2 emissions under future climate change and grid decarbonization",
        journal: "Building and Environment",
        tier: "Q1",
        status: "Under Revision",
        year: 2026,
        doi: null,
        url: null,
        topics: ["Multi-Objective Optimization", "Future Climate Change", "Grid Decarbonization", "CO2 Emissions"],
        bibtexKey: "haghighatnejad2026datadriven"
      },
      {
        id: "j-egyr-2026",
        authors: "K. Haghighatnejad Chobari, et al.",
        title: "Unveiling the impact of Urban Heat Island (UHI) effect on photovoltaic panel efficiency: A case study in Mashhad, Iran",
        journal: "Energy Reports",
        tier: "Q1",
        status: "Published",
        year: 2026,
        doi: "10.1016/j.egyr.2026.109044",
        url: "https://doi.org/10.1016/j.egyr.2026.109044",
        topics: ["Urban Heat Island", "Photovoltaic Efficiency", "Urban Microclimate"],
        bibtexKey: "haghighatnejad2026uhi"
      },
      {
        id: "j-buildings-2023",
        authors: "K. Haghighatnejad Chobari, et al.",
        title: "Optimizing Daylight and Ventilation Performance: A Building Envelope Design Methodology",
        journal: "Buildings",
        tier: "Q1",
        status: "Published",
        year: 2023,
        doi: "10.3390/buildings13112840",
        url: "https://doi.org/10.3390/buildings13112840",
        topics: ["Daylighting", "Natural Ventilation", "Envelope Design", "CFD"],
        bibtexKey: "haghighatnejad2023daylight"
      },
      {
        id: "j-enbuild-2021",
        authors: "K. Haghighatnejad Chobari, et al.",
        title: "Energy Performance of Building Integrated Photovoltaic High-Rise Buildings: Case Study of Tehran, Iran",
        journal: "Energy and Buildings",
        tier: "Q1",
        status: "Published",
        year: 2021,
        doi: "10.1016/j.enbuild.2020.110707",
        url: "https://doi.org/10.1016/j.enbuild.2020.110707",
        topics: ["BIPV", "High-Rise Buildings", "Building Energy Performance"],
        bibtexKey: "haghighatnejad2021bipv"
      }
    ],

    conferences: [
      {
        id: "c-icese-2018",
        authors: "K. Haghighatnejad Chobari, et al.",
        title: "Potential of Saving Electricity Energy in Common Housing by Photovoltaic Panels in Mashhad using Ladybug",
        venue: "6th International Conference on Solar Energy (ICESE 2018)",
        year: "2018",
        format: "Conference Presentation",
        url: "https://www.researchgate.net/publication/334697622_Potential_of_Saving_Electricity_Energy_in_Common_Housing_by_Photovoltaic_Panels_in_Mashhad_with_Ladybug",
        topics: ["Photovoltaics", "Ladybug Tools", "Residential Energy"],
        bibtexKey: "haghighatnejad2018mashhad"
      },
      {
        id: "c-isfahan-roof",
        authors: "K. Haghighatnejad Chobari, et al.",
        title: "The Effect of Flat Roofing Materials on Building Heating Energy Consumption (Isfahan Case Study)",
        venue: "International Conference on Energy Management in Buildings and Related Technologies",
        year: "Conference",
        format: "Conference Presentation",
        url: "https://www.researchgate.net/publication/350453442_The_effect_of_flat_roof_insulation_on_the_amount_of_heating_energy_consumption_of_the_building_Case_study_of_Isfahan_tathyr_ayq_kary_bam_tkht_br_myzan_msrf_anrzhy_grmayshy_sakhtman_nmwnh_mwrdy_asfhan",
        topics: ["Roof Insulation", "Heating Energy", "Thermal Envelope"],
        bibtexKey: "haghighatnejad2019isfahan"
      }
    ],

    books: [
      {
        id: "b-passive",
        title: "Review of Passive Design Strategies in Cooling and Heating",
        role: "Author",
        url: "https://opac.nlai.ir/opac-prod/bibliographic/8689219",
        bibtexKey: "haghighatnejad_passive"
      },
      {
        id: "b-cfd",
        title: "Computational Fluid Dynamics in Building Design",
        role: "Translator (English to Persian)",
        url: "https://opac.nlai.ir/opac-prod/bibliographic/8693142",
        bibtexKey: "haghighatnejad_cfd"
      }
    ]
  },

  educationLinks: [
    "https://webthesis.biblio.polito.it/32612/",
    null,
    null
  ],

  experienceTracks: [
    "practice",
    "practice",
    "research",
    "practice",
    "research",
    "research",
    "teaching",
    "teaching",
    "teaching"
  ],

  certificates: [
    {
      title: "One Click LCA EPD Bootcamp",
      issuer: "One Click LCA Academy",
      year: "2023",
      detail: "10-hour training in Environmental Product Declarations (EPDs) and Life Cycle Assessment (LCA)",
      url: "https://academy.oneclicklca.com/certificates/pqlyuc31up",
      verified: true
    },
    {
      title: "One Click LCA Summer School for North America",
      issuer: "One Click LCA Academy",
      year: "2022",
      detail: "28-hour intensive training in Life Cycle Assessment (LCA) and building sustainability",
      url: "https://academy.oneclicklca.com/certificates/qfcsjkoubc",
      verified: true
    },
    {
      title: "Efficient HVAC Systems",
      issuer: "Delft University of Technology (TU Delft)",
      year: "2021",
      detail: "Specialized professional certificate in building thermal and HVAC system efficiency",
      url: null,
      verified: false
    },
    {
      title: "Energy Demand in Buildings",
      issuer: "Delft University of Technology (TU Delft)",
      year: "2020",
      detail: "Specialized professional certificate in building energy balance, passive design, and demand reduction",
      url: null,
      verified: false
    }
  ],

  skills: [
    {
      domain: "bim",
      category: "Architectural Design & BIM",
      groups: [
        { label: "BIM & Parametric Modeling", items: ["Revit", "Rhino", "Grasshopper"] },
        { label: "Practice & Craft", items: ["BIM Coordination", "Architectural Drawing", "Interdisciplinary Design"] }
      ]
    },
    {
      domain: "simulation",
      category: "Building Performance Simulation",
      groups: [
        { label: "Energy & Thermal", items: ["EnergyPlus", "Honeybee", "Ladybug Tools"] },
        { label: "Daylighting & Lighting", items: ["DIALux evo", "Radiance", "Daysim"] },
        { label: "Airflow & CFD", items: ["Butterfly", "Autodesk CFD", "Eddy3D"] },
        { label: "Acoustics", items: ["ODEON", "Pachyderm"] }
      ]
    },
    {
      domain: "lca",
      category: "Life Cycle Assessment (LCA)",
      groups: [
        { label: "Embodied Carbon & EPDs", items: ["One Click LCA", "EPD Analysis", "SimaPro"] }
      ]
    },
    {
      domain: "lca",
      category: "Urban Microclimate & GIS",
      groups: [
        { label: "Environmental & Geospatial", items: ["ENVI-met", "Morpho", "Dragonfly", "GIS & Remote Sensing"] }
      ]
    },
    {
      domain: "optimization",
      category: "Optimization, Data Science & AI",
      groups: [
        { label: "Multi-Objective Optimization", items: ["jEPlus", "Galapagos", "Octopus", "Wallacei", "Opossum"] },
        { label: "Programming & AI", items: ["Python", "Machine Learning", "Deep Learning", "App Development"] }
      ]
    },
    {
      domain: "human",
      category: "Human-Centered & Research Tools",
      groups: [
        { label: "Lighting & Neuro-Architecture", items: ["ALFA", "OWL", "NeuroVision", "EEG", "fMRI"] },
        { label: "Research Synthesis", items: ["NVivo", "EndNote", "VOSviewer", "VR / AR / MR"] }
      ]
    }
  ],

  languageLevels: [100, 90, 90]
};
