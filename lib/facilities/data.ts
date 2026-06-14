export type FacilityType =
  | "TEACHING_HOSPITAL"
  | "FEDERAL_MEDICAL_CENTRE"
  | "SPECIALIST_HOSPITAL"
  | "GENERAL_HOSPITAL"
  | "PHC";

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  state: string;
  address: string;
  lat: number;
  lng: number;
  phone?: string;
  emergency: boolean;
}

export const FACILITIES: Facility[] = [
  // ── SOUTH WEST ──────────────────────────────────────────────────────────────

  // Lagos
  { id: "luth",       name: "Lagos University Teaching Hospital (LUTH)",          type: "TEACHING_HOSPITAL",      state: "Lagos",       address: "Idi-Araba, Surulere, Lagos",               lat: 6.5236,  lng: 3.3590,  phone: "01-7642548",  emergency: true  },
  { id: "lasuth",     name: "Lagos State University Teaching Hospital",            type: "TEACHING_HOSPITAL",      state: "Lagos",       address: "1–5 Oba Akinjobi Way, Ikeja, Lagos",        lat: 6.5814,  lng: 3.3515,  phone: "01-4934212",  emergency: true  },
  { id: "fmc-ebute",  name: "Federal Medical Centre Ebute-Metta",                 type: "FEDERAL_MEDICAL_CENTRE", state: "Lagos",       address: "2 Oba Aremu St, Ebute-Metta, Lagos",       lat: 6.4739,  lng: 3.3847,                         emergency: true  },
  { id: "lagos-isl",  name: "Lagos Island General Hospital",                      type: "GENERAL_HOSPITAL",       state: "Lagos",       address: "1 Hospital Rd, Lagos Island",               lat: 6.4541,  lng: 3.3947,  phone: "01-2630614",  emergency: true  },
  { id: "gbagada",    name: "Gbagada General Hospital",                            type: "GENERAL_HOSPITAL",       state: "Lagos",       address: "1 Hospital Rd, Gbagada, Lagos",             lat: 6.5578,  lng: 3.3906,                         emergency: true  },
  { id: "igbobi",     name: "National Orthopaedic Hospital Igbobi",               type: "SPECIALIST_HOSPITAL",    state: "Lagos",       address: "Ikorodu Rd, Igbobi, Lagos",                 lat: 6.5378,  lng: 3.3614,                         emergency: false },
  { id: "alimosho",   name: "Alimosho General Hospital",                          type: "GENERAL_HOSPITAL",       state: "Lagos",       address: "Igando Rd, Alimosho, Lagos",                lat: 6.5814,  lng: 3.2553,                         emergency: true  },
  { id: "badagry",    name: "General Hospital Badagry",                            type: "GENERAL_HOSPITAL",       state: "Lagos",       address: "Hospital Rd, Badagry, Lagos",               lat: 6.4144,  lng: 2.8836,                         emergency: true  },
  { id: "epe",        name: "General Hospital Epe",                                type: "GENERAL_HOSPITAL",       state: "Lagos",       address: "Hospital Lane, Epe, Lagos",                 lat: 6.5856,  lng: 3.9806,                         emergency: true  },
  { id: "isolo",      name: "Isolo General Hospital",                              type: "GENERAL_HOSPITAL",       state: "Lagos",       address: "Ago Palace Way, Isolo, Lagos",              lat: 6.4972,  lng: 3.3228,                         emergency: true  },

  // Oyo
  { id: "uch",        name: "University College Hospital (UCH) Ibadan",           type: "TEACHING_HOSPITAL",      state: "Oyo",         address: "Queen Elizabeth Rd, Ibadan",                lat: 7.3941,  lng: 3.8926,  phone: "02-2410088",  emergency: true  },
  { id: "adeoyo",     name: "Adeoyo State Hospital Ibadan",                        type: "GENERAL_HOSPITAL",       state: "Oyo",         address: "Ring Rd, Ibadan",                           lat: 7.3778,  lng: 3.8925,                         emergency: true  },
  { id: "ringroad",   name: "Ring Road State Hospital Ibadan",                     type: "GENERAL_HOSPITAL",       state: "Oyo",         address: "Ring Rd, Ibadan",                           lat: 7.3722,  lng: 3.9031,                         emergency: true  },
  { id: "ogbomoso",   name: "State Hospital Ogbomosho",                            type: "GENERAL_HOSPITAL",       state: "Oyo",         address: "Hospital Rd, Ogbomosho",                    lat: 8.1356,  lng: 4.2395,                         emergency: true  },

  // Ogun
  { id: "fmc-ab",     name: "Federal Medical Centre Abeokuta",                    type: "FEDERAL_MEDICAL_CENTRE", state: "Ogun",        address: "Idi-Aba, Abeokuta",                         lat: 7.1475,  lng: 3.3473,  phone: "039-2461007", emergency: true  },
  { id: "oouth",      name: "Olabisi Onabanjo University Teaching Hospital",      type: "TEACHING_HOSPITAL",      state: "Ogun",        address: "Sagamu, Ogun State",                        lat: 6.8408,  lng: 3.6391,                         emergency: true  },
  { id: "ijebu-ode",  name: "General Hospital Ijebu-Ode",                         type: "GENERAL_HOSPITAL",       state: "Ogun",        address: "Hospital Rd, Ijebu-Ode",                    lat: 6.8186,  lng: 3.9303,                         emergency: true  },

  // Osun
  { id: "oauth",      name: "Obafemi Awolowo University Teaching Hospital (OAUTH)",type: "TEACHING_HOSPITAL",     state: "Osun",        address: "Ile-Ife, Osun State",                       lat: 7.4784,  lng: 4.5625,  phone: "036-230291",  emergency: true  },
  { id: "osun-osg",   name: "Osun State General Hospital Osogbo",                 type: "GENERAL_HOSPITAL",       state: "Osun",        address: "Oke-Fia, Osogbo",                           lat: 7.7707,  lng: 4.5572,                         emergency: true  },

  // Ondo
  { id: "fmc-owo",    name: "Federal Medical Centre Owo",                          type: "FEDERAL_MEDICAL_CENTRE", state: "Ondo",        address: "Hospital Rd, Owo",                          lat: 7.1965,  lng: 5.5868,                         emergency: true  },
  { id: "akure-sh",   name: "State Hospital Akure",                                type: "GENERAL_HOSPITAL",       state: "Ondo",        address: "Oyemekun Rd, Akure",                        lat: 7.2569,  lng: 5.1963,                         emergency: true  },

  // Ekiti
  { id: "fth-ekiti",  name: "Federal Teaching Hospital Ido-Ekiti",                type: "TEACHING_HOSPITAL",      state: "Ekiti",       address: "Ido-Ekiti, Ekiti State",                    lat: 7.7218,  lng: 5.1200,                         emergency: true  },
  { id: "eksuth",     name: "Ekiti State University Teaching Hospital",            type: "TEACHING_HOSPITAL",      state: "Ekiti",       address: "Ado-Ekiti, Ekiti State",                    lat: 7.6217,  lng: 5.2176,                         emergency: true  },

  // ── SOUTH SOUTH ─────────────────────────────────────────────────────────────

  // Rivers
  { id: "upth",       name: "University of Port Harcourt Teaching Hospital",      type: "TEACHING_HOSPITAL",      state: "Rivers",      address: "East-West Rd, Choba, Port Harcourt",        lat: 4.8956,  lng: 6.9264,  phone: "084-230051",  emergency: true  },
  { id: "bmsh",       name: "Braithwaite Memorial Specialist Hospital",           type: "SPECIALIST_HOSPITAL",    state: "Rivers",      address: "Moscow Rd, Port Harcourt",                  lat: 4.7866,  lng: 7.0134,                         emergency: true  },
  { id: "rsuth",      name: "Rivers State University Teaching Hospital",          type: "TEACHING_HOSPITAL",      state: "Rivers",      address: "Diobu, Port Harcourt",                      lat: 4.8420,  lng: 7.0312,                         emergency: true  },

  // Delta
  { id: "fmc-asaba",  name: "Federal Medical Centre Asaba",                       type: "FEDERAL_MEDICAL_CENTRE", state: "Delta",       address: "Nnebisi Rd, Asaba",                         lat: 6.2009,  lng: 6.7381,                         emergency: true  },
  { id: "central-wri",name: "Central Hospital Warri",                             type: "GENERAL_HOSPITAL",       state: "Delta",       address: "Airport Rd, Warri",                         lat: 5.5170,  lng: 5.7571,                         emergency: true  },
  { id: "delsuth",    name: "Delta State University Teaching Hospital",           type: "TEACHING_HOSPITAL",      state: "Delta",       address: "Oghara, Delta State",                       lat: 5.7500,  lng: 5.8167,                         emergency: true  },

  // Edo
  { id: "ubth",       name: "University of Benin Teaching Hospital (UBTH)",       type: "TEACHING_HOSPITAL",      state: "Edo",         address: "PMB 1111, Benin City",                      lat: 6.3542,  lng: 5.6145,  phone: "052-601090",  emergency: true  },
  { id: "central-edo",name: "Central Hospital Benin City",                        type: "GENERAL_HOSPITAL",       state: "Edo",         address: "Akpakpava Rd, Benin City",                  lat: 6.3350,  lng: 5.6198,                         emergency: true  },
  { id: "irrua",      name: "Irrua Specialist Teaching Hospital",                 type: "TEACHING_HOSPITAL",      state: "Edo",         address: "Irrua, Edo State",                          lat: 6.7500,  lng: 6.1000,                         emergency: true  },

  // Cross River
  { id: "ucth",       name: "University of Calabar Teaching Hospital",            type: "TEACHING_HOSPITAL",      state: "Cross River", address: "Moore Rd, Calabar",                         lat: 4.9633,  lng: 8.3294,  phone: "087-234567",  emergency: true  },
  { id: "gen-cal",    name: "General Hospital Calabar",                            type: "GENERAL_HOSPITAL",       state: "Cross River", address: "Murtala Mohammed Way, Calabar",             lat: 4.9631,  lng: 8.3226,                         emergency: true  },

  // Akwa Ibom
  { id: "uuth",       name: "University of Uyo Teaching Hospital",                type: "TEACHING_HOSPITAL",      state: "Akwa Ibom",   address: "Ibiaku Rd, Uyo",                            lat: 5.0217,  lng: 7.9136,  phone: "085-200302",  emergency: true  },
  { id: "gen-uyo",    name: "General Hospital Uyo",                                type: "GENERAL_HOSPITAL",       state: "Akwa Ibom",   address: "Wellington Bassey Way, Uyo",                lat: 5.0432,  lng: 7.9219,                         emergency: true  },

  // Bayelsa
  { id: "fmc-yenagoa",name: "Federal Medical Centre Yenagoa",                    type: "FEDERAL_MEDICAL_CENTRE", state: "Bayelsa",     address: "Hospital Rd, Yenagoa",                      lat: 4.9267,  lng: 6.2676,                         emergency: true  },
  { id: "dscs",       name: "Diette-Spiff Civil Hospital Yenagoa",               type: "GENERAL_HOSPITAL",       state: "Bayelsa",     address: "Ekeki Rd, Yenagoa",                         lat: 4.9189,  lng: 6.2612,                         emergency: true  },

  // ── SOUTH EAST ──────────────────────────────────────────────────────────────

  // Anambra
  { id: "nauth",      name: "Nnamdi Azikiwe University Teaching Hospital",        type: "TEACHING_HOSPITAL",      state: "Anambra",     address: "Nnewi, Anambra State",                      lat: 6.0119,  lng: 6.9127,                         emergency: true  },
  { id: "coouth",     name: "Chukwuemeka Odumegwu Ojukwu University Teaching Hospital", type: "TEACHING_HOSPITAL", state: "Anambra", address: "Awka, Anambra State",                    lat: 6.2120,  lng: 7.0676,                         emergency: true  },
  { id: "gen-onitsha",name: "General Hospital Onitsha",                           type: "GENERAL_HOSPITAL",       state: "Anambra",     address: "Bridge Head, Onitsha",                      lat: 6.1470,  lng: 6.7836,                         emergency: true  },

  // Imo
  { id: "fmc-owerri", name: "Federal Medical Centre Owerri",                      type: "FEDERAL_MEDICAL_CENTRE", state: "Imo",         address: "Orlu Rd, Owerri",                           lat: 5.4836,  lng: 7.0333,                         emergency: true  },
  { id: "imsuth",     name: "Imo State University Teaching Hospital",             type: "TEACHING_HOSPITAL",      state: "Imo",         address: "Orlu, Imo State",                           lat: 5.7916,  lng: 7.0388,                         emergency: true  },
  { id: "gen-owerri", name: "General Hospital Owerri",                             type: "GENERAL_HOSPITAL",       state: "Imo",         address: "Wetheral Rd, Owerri",                       lat: 5.4919,  lng: 7.0313,                         emergency: true  },

  // Enugu
  { id: "unth",       name: "University of Nigeria Teaching Hospital (UNTH)",     type: "TEACHING_HOSPITAL",      state: "Enugu",       address: "Enugu-Onitsha Expressway, Enugu",           lat: 6.4428,  lng: 7.5058,  phone: "042-253144",  emergency: true  },
  { id: "park-lane",  name: "Park Lane General Hospital Enugu",                   type: "GENERAL_HOSPITAL",       state: "Enugu",       address: "Park Lane, GRA Enugu",                      lat: 6.4578,  lng: 7.5247,                         emergency: true  },

  // Abia
  { id: "absuth",     name: "Abia State University Teaching Hospital",            type: "TEACHING_HOSPITAL",      state: "Abia",        address: "Aba, Abia State",                           lat: 5.1058,  lng: 7.3671,                         emergency: true  },
  { id: "fmc-umua",   name: "Federal Medical Centre Umuahia",                     type: "FEDERAL_MEDICAL_CENTRE", state: "Abia",        address: "Umuahia, Abia State",                       lat: 5.5320,  lng: 7.4861,                         emergency: true  },

  // Ebonyi
  { id: "fmc-abakaliki", name: "Federal Medical Centre Abakaliki",               type: "FEDERAL_MEDICAL_CENTRE", state: "Ebonyi",      address: "Abakaliki, Ebonyi State",                   lat: 6.3249,  lng: 8.1137,                         emergency: true  },
  { id: "ebsuth",     name: "Ebonyi State University Teaching Hospital",          type: "TEACHING_HOSPITAL",      state: "Ebonyi",      address: "Abakaliki, Ebonyi State",                   lat: 6.3312,  lng: 8.1089,                         emergency: true  },

  // ── NORTH CENTRAL ───────────────────────────────────────────────────────────

  // FCT Abuja
  { id: "natl-hosp",  name: "National Hospital Abuja",                            type: "SPECIALIST_HOSPITAL",    state: "FCT",         address: "Central Business District, Abuja",          lat: 9.0579,  lng: 7.4951,  phone: "09-5238901",  emergency: true  },
  { id: "uath",       name: "University of Abuja Teaching Hospital",              type: "TEACHING_HOSPITAL",      state: "FCT",         address: "Gwagwalada, FCT Abuja",                     lat: 8.9435,  lng: 7.0897,  phone: "09-8820578",  emergency: true  },
  { id: "garki",      name: "Garki Hospital Abuja",                               type: "GENERAL_HOSPITAL",       state: "FCT",         address: "Area 3, Garki, Abuja",                      lat: 9.0403,  lng: 7.4728,                         emergency: true  },
  { id: "wuse",       name: "Wuse General Hospital",                              type: "GENERAL_HOSPITAL",       state: "FCT",         address: "Wuse Zone 6, Abuja",                        lat: 9.0635,  lng: 7.4814,                         emergency: true  },
  { id: "asokoro",    name: "Asokoro District Hospital",                          type: "GENERAL_HOSPITAL",       state: "FCT",         address: "Asokoro, Abuja",                            lat: 9.0478,  lng: 7.5257,                         emergency: true  },
  { id: "kubwa",      name: "Kubwa General Hospital",                             type: "GENERAL_HOSPITAL",       state: "FCT",         address: "Kubwa, FCT Abuja",                          lat: 9.1419,  lng: 7.3528,                         emergency: true  },

  // Niger
  { id: "fmc-bida",   name: "Federal Medical Centre Bida",                        type: "FEDERAL_MEDICAL_CENTRE", state: "Niger",       address: "Hospital Rd, Bida",                         lat: 9.0741,  lng: 6.0111,                         emergency: true  },
  { id: "ibb-minna",  name: "IBB Specialist Hospital Minna",                      type: "SPECIALIST_HOSPITAL",    state: "Niger",       address: "Ibrahim Babangida Way, Minna",              lat: 9.6139,  lng: 6.5569,                         emergency: true  },

  // Kwara
  { id: "uith",       name: "University of Ilorin Teaching Hospital",             type: "TEACHING_HOSPITAL",      state: "Kwara",       address: "Oke-Oya, Ilorin",                           lat: 8.4966,  lng: 4.5426,  phone: "031-221010",  emergency: true  },
  { id: "gen-ilorin", name: "General Hospital Ilorin",                            type: "GENERAL_HOSPITAL",       state: "Kwara",       address: "Sulu Gambari Rd, Ilorin",                   lat: 8.4976,  lng: 4.5562,                         emergency: true  },

  // Kogi
  { id: "fth-lokoja", name: "Federal Teaching Hospital Lokoja",                   type: "TEACHING_HOSPITAL",      state: "Kogi",        address: "Hospital Rd, Lokoja",                       lat: 7.7974,  lng: 6.7378,                         emergency: true  },
  { id: "gen-lokoja", name: "Kogi State General Hospital Lokoja",                 type: "GENERAL_HOSPITAL",       state: "Kogi",        address: "Lokoja, Kogi State",                        lat: 7.8003,  lng: 6.7431,                         emergency: true  },

  // Benue
  { id: "fmc-makurdi",name: "Federal Medical Centre Makurdi",                     type: "FEDERAL_MEDICAL_CENTRE", state: "Benue",       address: "Makurdi, Benue State",                      lat: 7.7318,  lng: 8.5218,                         emergency: true  },
  { id: "bsuth",      name: "Benue State University Teaching Hospital",           type: "TEACHING_HOSPITAL",      state: "Benue",       address: "Makurdi, Benue State",                      lat: 7.7280,  lng: 8.5185,                         emergency: true  },

  // Nasarawa
  { id: "fth-keffi",  name: "Federal Teaching Hospital Keffi",                    type: "TEACHING_HOSPITAL",      state: "Nasarawa",    address: "Keffi, Nasarawa State",                     lat: 8.8471,  lng: 7.8742,                         emergency: true  },
  { id: "gen-lafia",  name: "General Hospital Lafia",                             type: "GENERAL_HOSPITAL",       state: "Nasarawa",    address: "Lafia, Nasarawa State",                     lat: 8.4931,  lng: 8.5156,                         emergency: true  },

  // Plateau
  { id: "ujth",       name: "University of Jos Teaching Hospital",                type: "TEACHING_HOSPITAL",      state: "Plateau",     address: "Rantya, Jos",                               lat: 9.8965,  lng: 8.8583,  phone: "073-452870",  emergency: true  },
  { id: "psh",        name: "Plateau Specialist Hospital",                         type: "SPECIALIST_HOSPITAL",    state: "Plateau",     address: "Tafawa Balewa Way, Jos",                    lat: 9.9147,  lng: 8.8896,                         emergency: true  },

  // ── NORTH WEST ──────────────────────────────────────────────────────────────

  // Kano
  { id: "akth",       name: "Aminu Kano Teaching Hospital",                       type: "TEACHING_HOSPITAL",      state: "Kano",        address: "Zaria Rd, Kano",                            lat: 12.0022, lng: 8.5919,  phone: "064-630472",  emergency: true  },
  { id: "mmsh",       name: "Murtala Muhammad Specialist Hospital Kano",          type: "SPECIALIST_HOSPITAL",    state: "Kano",        address: "Muritala Mohammed Way, Kano",               lat: 11.9961, lng: 8.5236,                         emergency: true  },
  { id: "nassarawa-kano", name: "Nassarawa General Hospital Kano",               type: "GENERAL_HOSPITAL",       state: "Kano",        address: "Nassarawa GRA, Kano",                       lat: 11.9980, lng: 8.5310,                         emergency: true  },

  // Kaduna
  { id: "abuth",      name: "Ahmadu Bello University Teaching Hospital (ABUTH)",  type: "TEACHING_HOSPITAL",      state: "Kaduna",      address: "Samaru, Zaria",                             lat: 11.0855, lng: 7.7186,  phone: "069-333076",  emergency: true  },
  { id: "bardik",     name: "Barau Dikko Teaching Hospital Kaduna",               type: "TEACHING_HOSPITAL",      state: "Kaduna",      address: "Ali Akilu Rd, Kaduna",                      lat: 10.5203, lng: 7.4414,                         emergency: true  },
  { id: "gen-kaduna", name: "General Hospital Kaduna",                            type: "GENERAL_HOSPITAL",       state: "Kaduna",      address: "Constitution Rd, Kaduna",                   lat: 10.5136, lng: 7.4359,                         emergency: true  },

  // Katsina
  { id: "fmc-katsina",name: "Federal Medical Centre Katsina",                     type: "FEDERAL_MEDICAL_CENTRE", state: "Katsina",     address: "Hospital Rd, Katsina",                      lat: 12.9908, lng: 7.5975,                         emergency: true  },
  { id: "gen-katsina",name: "General Hospital Katsina",                           type: "GENERAL_HOSPITAL",       state: "Katsina",     address: "Katsina, Katsina State",                    lat: 12.9880, lng: 7.5950,                         emergency: true  },

  // Kebbi
  { id: "fth-kebbi",  name: "Federal Teaching Hospital Birnin Kebbi",             type: "TEACHING_HOSPITAL",      state: "Kebbi",       address: "Birnin Kebbi, Kebbi State",                 lat: 12.4539, lng: 4.1975,                         emergency: true  },
  { id: "gen-kebbi",  name: "General Hospital Birnin Kebbi",                      type: "GENERAL_HOSPITAL",       state: "Kebbi",       address: "Birnin Kebbi, Kebbi State",                 lat: 12.4560, lng: 4.2010,                         emergency: true  },

  // Jigawa
  { id: "fmc-bk",     name: "Federal Medical Centre Birnin Kudu",                 type: "FEDERAL_MEDICAL_CENTRE", state: "Jigawa",      address: "Birnin Kudu, Jigawa State",                 lat: 11.4459, lng: 9.4878,                         emergency: true  },
  { id: "gen-dutse",  name: "General Hospital Dutse",                             type: "GENERAL_HOSPITAL",       state: "Jigawa",      address: "Dutse, Jigawa State",                       lat: 11.7616, lng: 9.3451,                         emergency: true  },

  // Zamfara
  { id: "fmc-gusau",  name: "Federal Medical Centre Gusau",                       type: "FEDERAL_MEDICAL_CENTRE", state: "Zamfara",     address: "Gusau, Zamfara State",                      lat: 12.1700, lng: 6.6614,                         emergency: true  },
  { id: "gen-gusau",  name: "General Hospital Gusau",                             type: "GENERAL_HOSPITAL",       state: "Zamfara",     address: "Gusau, Zamfara State",                      lat: 12.1720, lng: 6.6640,                         emergency: false },

  // Sokoto
  { id: "uduth",      name: "Usmanu Danfodiyo University Teaching Hospital",      type: "TEACHING_HOSPITAL",      state: "Sokoto",      address: "Sokoto, Sokoto State",                      lat: 13.0622, lng: 5.2314,  phone: "060-235901",  emergency: true  },
  { id: "gen-sokoto", name: "Specialist Hospital Sokoto",                         type: "SPECIALIST_HOSPITAL",    state: "Sokoto",      address: "Sultan Abubakar Rd, Sokoto",                lat: 13.0581, lng: 5.2478,                         emergency: true  },

  // ── NORTH EAST ──────────────────────────────────────────────────────────────

  // Borno
  { id: "umth",       name: "University of Maiduguri Teaching Hospital",          type: "TEACHING_HOSPITAL",      state: "Borno",       address: "Maiduguri, Borno State",                    lat: 11.8333, lng: 13.1500, phone: "076-232014",  emergency: true  },
  { id: "ssh-maidu",  name: "State Specialist Hospital Maiduguri",                type: "SPECIALIST_HOSPITAL",    state: "Borno",       address: "Shehu Laminu Way, Maiduguri",                lat: 11.8311, lng: 13.1566,                         emergency: true  },

  // Yobe
  { id: "fmc-nguru",  name: "Federal Medical Centre Nguru",                       type: "FEDERAL_MEDICAL_CENTRE", state: "Yobe",        address: "Nguru, Yobe State",                         lat: 12.8785, lng: 10.4545,                         emergency: true  },
  { id: "gen-damaturu",name: "General Hospital Damaturu",                         type: "GENERAL_HOSPITAL",       state: "Yobe",        address: "Damaturu, Yobe State",                      lat: 11.7469, lng: 11.9648,                         emergency: true  },

  // Adamawa
  { id: "fmc-yola",   name: "Federal Medical Centre Yola",                        type: "FEDERAL_MEDICAL_CENTRE", state: "Adamawa",     address: "Yola, Adamawa State",                       lat: 9.2035,  lng: 12.4954,                         emergency: true  },
  { id: "ssh-yola",   name: "Specialist Hospital Yola",                           type: "SPECIALIST_HOSPITAL",    state: "Adamawa",     address: "Yola, Adamawa State",                       lat: 9.2328,  lng: 12.4484,                         emergency: true  },

  // Taraba
  { id: "fmc-jalingo",name: "Federal Medical Centre Jalingo",                     type: "FEDERAL_MEDICAL_CENTRE", state: "Taraba",      address: "Jalingo, Taraba State",                     lat: 8.8989,  lng: 11.3732,                         emergency: true  },
  { id: "gen-jalingo",name: "General Hospital Jalingo",                           type: "GENERAL_HOSPITAL",       state: "Taraba",      address: "Jalingo, Taraba State",                     lat: 8.8934,  lng: 11.3671,                         emergency: false },

  // Gombe
  { id: "fth-gombe",  name: "Federal Teaching Hospital Gombe",                    type: "TEACHING_HOSPITAL",      state: "Gombe",       address: "Gombe, Gombe State",                        lat: 10.2872, lng: 11.1671,                         emergency: true  },
  { id: "ssh-gombe",  name: "Specialist Hospital Gombe",                          type: "SPECIALIST_HOSPITAL",    state: "Gombe",       address: "Gombe, Gombe State",                        lat: 10.2824, lng: 11.1758,                         emergency: true  },

  // Bauchi
  { id: "atbuth",     name: "Abubakar Tafawa Balewa University Teaching Hospital",type: "TEACHING_HOSPITAL",      state: "Bauchi",      address: "Bauchi, Bauchi State",                      lat: 10.3085, lng: 9.8458,                         emergency: true  },
  { id: "fmc-azare",  name: "Federal Medical Centre Azare",                       type: "FEDERAL_MEDICAL_CENTRE", state: "Bauchi",      address: "Azare, Bauchi State",                       lat: 11.6851, lng: 10.1880,                         emergency: true  },

  // ── NOTABLE PHCs (state capitals) ───────────────────────────────────────────
  { id: "phc-lekki",  name: "Lekki PHC",                                          type: "PHC",                    state: "Lagos",       address: "Lekki Phase 1, Lagos",                      lat: 6.4698,  lng: 3.5852,                         emergency: false },
  { id: "phc-surulere",name: "Surulere PHC",                                      type: "PHC",                    state: "Lagos",       address: "Surulere, Lagos",                           lat: 6.4999,  lng: 3.3584,                         emergency: false },
  { id: "phc-garki",  name: "Garki PHC Abuja",                                    type: "PHC",                    state: "FCT",         address: "Garki Area 2, Abuja",                       lat: 9.0317,  lng: 7.4761,                         emergency: false },
  { id: "phc-ibadan", name: "Yemetu PHC Ibadan",                                  type: "PHC",                    state: "Oyo",         address: "Yemetu, Ibadan",                            lat: 7.4006,  lng: 3.9022,                         emergency: false },
  { id: "phc-ph",     name: "Mile 1 PHC Port Harcourt",                           type: "PHC",                    state: "Rivers",      address: "Mile 1, Port Harcourt",                     lat: 4.8057,  lng: 7.0177,                         emergency: false },
  { id: "phc-enugu",  name: "Uwani PHC Enugu",                                    type: "PHC",                    state: "Enugu",       address: "Uwani, Enugu",                              lat: 6.4312,  lng: 7.5016,                         emergency: false },
  { id: "phc-kano",   name: "Kofar Ruwa PHC Kano",                                type: "PHC",                    state: "Kano",        address: "Kofar Ruwa, Kano",                          lat: 12.0036, lng: 8.5919,                         emergency: false },
  { id: "phc-kaduna", name: "Barnawa PHC Kaduna",                                 type: "PHC",                    state: "Kaduna",      address: "Barnawa, Kaduna",                           lat: 10.4967, lng: 7.4320,                         emergency: false },
  { id: "phc-benin",  name: "Aduwawa PHC Benin City",                             type: "PHC",                    state: "Edo",         address: "Aduwawa, Benin City",                       lat: 6.3658,  lng: 5.6678,                         emergency: false },
  { id: "phc-owerri", name: "Uratta PHC Owerri",                                  type: "PHC",                    state: "Imo",         address: "Uratta, Owerri",                            lat: 5.5011,  lng: 7.0352,                         emergency: false },
];
