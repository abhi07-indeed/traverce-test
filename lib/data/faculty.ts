import { encodePlaceId, FLOORS } from "@/lib/maps/floors";
import type { FloorKey } from "@/lib/maps/types";

export interface FacultyCabinSource {
  floor: number | null;
  room: string;
  professors: string[];
  designation?: string;
}

export interface FacultyCabin extends FacultyCabinSource {
  mapStatus: "available" | "to_be_updated";
  destination?: string;
  destinationLabel?: string;
}

const HOD_NODE_BY_CLUSTER: Record<string, string> = {
  A: "OFFICE_HOD",
  B: "OFFICE_HOD_C2",
  C: "OFFICE_HOD_C3",
  D: "OFFICE_HOD_C4",
  E: "OFFICE_HOD_C5",
};

const source: FacultyCabinSource[] = [
  {
    "floor": 2,
    "room": "S-201",
    "professors": [
      "Dr. Selva Kumar S"
    ],
    "designation": "Prof & Head Cluster C"
  },
  {
    "floor": 2,
    "room": "S-204",
    "professors": [
      "Dr. Shubha Rao V"
    ],
    "designation": "Prof & Head Cluster B"
  },
  {
    "floor": 2,
    "room": "S-205",
    "professors": [
      "Kanchana M Dixit",
      "Chaitra S P",
      "Mahalakshmi Manasa P"
    ]
  },
  {
    "floor": 2,
    "room": "S-206",
    "professors": [
      "Samhitha S B",
      "Vanishree",
      "Akshatha G"
    ]
  },
  {
    "floor": 2,
    "room": "S-207",
    "professors": [
      "Manasa M",
      "Amrutha Varshini A S",
      "Thejaswini D"
    ]
  },
  {
    "floor": 2,
    "room": "S-208",
    "professors": [
      "Roopashree C S",
      "Dr. Shwetha K S",
      "Rashmi Basavaraj P"
    ]
  },
  {
    "floor": 2,
    "room": "S-209",
    "professors": [
      "Dr. Priyanka C H",
      "Megavalli M",
      "Dr. Adarsha Sagar H V"
    ]
  },
  {
    "floor": 2,
    "room": "S-210",
    "professors": [
      "Praveen N",
      "Nanditha R M",
      "D Chaitra"
    ]
  },
  {
    "floor": 2,
    "room": "S-211",
    "professors": [
      "Dr. Latha N R"
    ],
    "designation": "Prof & Head Cluster D"
  },
  {
    "floor": 2,
    "room": "S-214",
    "professors": [
      "Dr. Sreelatha R"
    ],
    "designation": "Prof & Head Cluster E"
  },
  {
    "floor": 2,
    "room": "S-217",
    "professors": [
      "Dr. Selva Kumar S",
      "Basavaraj Jakkali"
    ]
  },
  {
    "floor": 2,
    "room": "S-218",
    "professors": [
      "Dr. Sarala D V",
      "Supreeth S",
      "Rohith Vaidya K"
    ]
  },
  {
    "floor": 2,
    "room": "S-219",
    "professors": [
      "Smt. Anusha S",
      "Smt. Megha J",
      "Ms. Leelavathi B"
    ]
  },
  {
    "floor": 2,
    "room": "S-225",
    "professors": [
      "Dr. Amith Shekhar C"
    ]
  },
  {
    "floor": 3,
    "room": "S-301",
    "professors": [
      "Harish V Mekali",
      "Smt. Shrisha M R"
    ]
  },
  {
    "floor": 3,
    "room": "S-302",
    "professors": [
      "Smt. K Sujatha",
      "Dr. Kiran Bailey"
    ]
  },
  {
    "floor": 3,
    "room": "S-303",
    "professors": [
      "Dr. Poornima G"
    ]
  },
  {
    "floor": 3,
    "room": "S-304",
    "professors": [
      "Smt. Sanjana T",
      "Smt. Bhavana H T"
    ]
  },
  {
    "floor": 3,
    "room": "S-305",
    "professors": [
      "Dr. Seshachalam D"
    ]
  },
  {
    "floor": 3,
    "room": "S-306",
    "professors": [
      "Dr. Siddappaji"
    ]
  },
  {
    "floor": 3,
    "room": "S-307",
    "professors": [
      "Dr. Lalitha S",
      "Dr. Archana H R"
    ]
  },
  {
    "floor": 3,
    "room": "S-308",
    "professors": [
      "Dr. Madhusudhan K N",
      "Dr. Kalpana R"
    ]
  },
  {
    "floor": 3,
    "room": "S-309",
    "professors": [
      "Dr. Hemavathi",
      "Pooja A P"
    ]
  },
  {
    "floor": 3,
    "room": "S-310",
    "professors": [
      "...Prith Kumar",
      "Eesha D"
    ]
  },
  {
    "floor": 3,
    "room": "S-311",
    "professors": [
      "Smt. Ashwini V",
      "Smt. Sowmya Sunkara"
    ]
  },
  {
    "floor": 3,
    "room": "S-312",
    "professors": [
      "Dr. K R Sudhindra",
      "Dr. Surendra H H"
    ]
  },
  {
    "floor": 3,
    "room": "S-313",
    "professors": [
      "Dr. Arathi R Shankar",
      "Dr. Jayanthi K Murthy"
    ]
  },
  {
    "floor": 3,
    "room": "S-314",
    "professors": [
      "Dr. K P Lakshmi"
    ],
    "designation": "Professor & HOD ECE"
  },
  {
    "floor": 3,
    "room": "S-315",
    "professors": [
      "Dr. M N Suma",
      "Dr. Veena N Hegde"
    ]
  },
  {
    "floor": 3,
    "room": "S-316",
    "professors": [
      "Smt. Monika Sharma D",
      "Dr. Veena M B"
    ]
  },
  {
    "floor": 3,
    "room": "S-317",
    "professors": [
      "Smt. Shaila V Hegde",
      "Geeta"
    ]
  },
  {
    "floor": 3,
    "room": "S-318",
    "professors": [
      "Dr. C Gururaj",
      "Dr. R Jayagowri"
    ]
  },
  {
    "floor": 3,
    "room": "S-321",
    "professors": [
      "Dr. H N Latha",
      "Smt. R C Radha"
    ]
  },
  {
    "floor": 3,
    "room": "S-322",
    "professors": [
      "Dr. Karthikeya G S",
      "Dr. Feroz Morab"
    ]
  },
  {
    "floor": 3,
    "room": "S-323",
    "professors": [
      "Dr. Maligi Anantha Sunil",
      "Dr. Shivkumar M"
    ]
  },
  {
    "floor": 3,
    "room": "S-324",
    "professors": [
      "Dr. Rajanikanth K N"
    ]
  },
  {
    "floor": 3,
    "room": "S-325",
    "professors": [
      "Dr. Geetishree Mishra"
    ]
  },
  {
    "floor": 3,
    "room": "S-327",
    "professors": [
      "Jyoti Ravikkumar"
    ]
  },
  {
    "floor": 4,
    "room": "S-401",
    "professors": [
      "Saritha A N",
      "Pradeep S"
    ]
  },
  {
    "floor": 4,
    "room": "S-402",
    "professors": [
      "Dr. Roopashree S",
      "Syed Akram"
    ]
  },
  {
    "floor": 4,
    "room": "S-403",
    "professors": [
      "Dr. Bhavani K",
      "Dr. Sarkunavathi A",
      "Sheetal V A"
    ]
  },
  {
    "floor": 4,
    "room": "S-404",
    "professors": [
      "Monisha G B",
      "Rekha G S",
      "Ms. Surabhi S",
      "Antara Roy Choudhury"
    ]
  },
  {
    "floor": 4,
    "room": "S-405",
    "professors": [
      "Dr. Shyamala G",
      "Dr. Latha N R"
    ]
  },
  {
    "floor": 4,
    "room": "S-406",
    "professors": [
      "Dr. Pallavi G B",
      "Dr. Asha G R"
    ]
  },
  {
    "floor": 4,
    "room": "S-407",
    "professors": [
      "Dr. Namratha M",
      "Shreevatsa D S",
      "Swathi Sridharan",
      "Ms. Srushti C S"
    ]
  },
  {
    "floor": 4,
    "room": "S-408",
    "professors": [
      "Shruti Hegdekar",
      "Smt. Sandhya A Kulkarni",
      "Smt. Ramya K M"
    ]
  },
  {
    "floor": 4,
    "room": "S-409",
    "professors": [
      "Shruthi K",
      "Vishala G"
    ]
  },
  {
    "floor": 4,
    "room": "S-410",
    "professors": [
      "Pooja Ahuja S",
      "Namitha S J",
      "Ms. Amruta B"
    ]
  },
  {
    "floor": 4,
    "room": "S-411",
    "professors": [
      "Dr. Umadevi V"
    ]
  },
  {
    "floor": 4,
    "room": "S-412",
    "professors": [
      "Dr. Jyothi S Nayak"
    ]
  },
  {
    "floor": 4,
    "room": "S-413",
    "professors": [
      "Madhavi R P",
      "Vikranth B M"
    ]
  },
  {
    "floor": 4,
    "room": "S-414",
    "professors": [
      "Dr. Kayarvizhy N"
    ]
  },
  {
    "floor": 4,
    "room": "S-415",
    "professors": [
      "Dr. Kavitha Sooda",
      "Dr. Seema Patil"
    ]
  },
  {
    "floor": 4,
    "room": "S-417",
    "professors": [
      "Dr. Raghavendra C K",
      "Dr. Naresh E"
    ]
  },
  {
    "floor": 4,
    "room": "S-420",
    "professors": [
      "Dr. Prameetha Pai",
      "Sunayana S",
      "Rajeshwari Madli",
      "Smt. Shravya A R"
    ]
  },
  {
    "floor": 4,
    "room": "S-421",
    "professors": [
      "Smt. Radhika A D",
      "Smt. Sneha S Bagalkot",
      "Smt. Sowmya T",
      "Ms. Ambuja K",
      "Ms. Sneha P"
    ]
  },
  {
    "floor": 4,
    "room": "S-422",
    "professors": [
      "Dr. Chaitra R",
      "Sushma D"
    ]
  },
  {
    "floor": 4,
    "room": "S-423",
    "professors": [
      "Surabhi S",
      "Pallavi C V"
    ]
  },
  {
    "floor": 4,
    "room": "S-424",
    "professors": [
      "Bhavana R H",
      "Anusha V"
    ]
  },
  {
    "floor": 4,
    "room": "S-425",
    "professors": [
      "Lakshmi Neelima",
      "Rezni S"
    ]
  },
  {
    "floor": 5,
    "room": "S-501",
    "professors": [
      "Dr. R Ashok Kumar"
    ]
  },
  {
    "floor": 5,
    "room": "S-502",
    "professors": [
      "Dr. P Jayarekha"
    ]
  },
  {
    "floor": 5,
    "room": "S-503",
    "professors": [
      "Dr. Shambhavi B R"
    ]
  },
  {
    "floor": 5,
    "room": "S-504",
    "professors": [
      "Dr. H S Guruprasad"
    ]
  },
  {
    "floor": 5,
    "room": "S-505",
    "professors": [
      "Dr. Mahalakshmi B S",
      "Dr. Preetha S"
    ]
  },
  {
    "floor": 5,
    "room": "S-506",
    "professors": [
      "Dr. Shobha T"
    ]
  },
  {
    "floor": 5,
    "room": "S-507",
    "professors": [
      "Rajeshwari K",
      "Dr. Anitha H M"
    ]
  },
  {
    "floor": 5,
    "room": "S-508",
    "professors": [
      "Harini S",
      "Dr. Roopa R"
    ]
  },
  {
    "floor": 5,
    "room": "S-516",
    "professors": [
      "Rashmi K B",
      "Dr. Sreelatha R"
    ]
  },
  {
    "floor": 5,
    "room": "S-517",
    "professors": [
      "Dr. Namratha K R",
      "Dr. Vanishri Arun"
    ]
  },
  {
    "floor": 5,
    "room": "S-521",
    "professors": [
      "Dr. Sudhamani M V"
    ]
  },
  {
    "floor": 5,
    "room": "FR-502",
    "professors": [
      "Dr. Ashok Kumar N",
      "Prof. Puneeth R",
      "Prof. Amaresha K",
      "Prof. Sunil",
      "Prof. Madhunandana H M",
      "Prof. Vamshi M Jois"
    ]
  },
  {
    "floor": 5,
    "room": "FR-518",
    "professors": [
      "Dr. Ambika P R",
      "Dr. Nagarathna C R"
    ]
  },
  {
    "floor": 5,
    "room": "FR-519",
    "professors": [
      "Dr. Vishruth B G"
    ]
  },
  {
    "floor": 5,
    "room": "FR-524",
    "professors": [
      "Dr. Dakshayini M"
    ],
    "designation": "Professor & HOD MEL"
  },
  {
    "floor": 7,
    "room": "FR-702",
    "professors": [
      "Dr. Monika P",
      "Prof. Swapna Subhash B"
    ]
  },
  {
    "floor": 7,
    "room": "FR-703",
    "professors": [
      "Prof. Spoorthi G S"
    ]
  },
  {
    "floor": 7,
    "room": "FR-704",
    "professors": [
      "Dr. Jahnavi S",
      "Prof. Maithri K"
    ]
  },
  {
    "floor": 7,
    "room": "FR-705",
    "professors": [
      "Prof. Swaroop B M",
      "Dr. Sandeep Varma N"
    ]
  },
  {
    "floor": 7,
    "room": "FR-706",
    "professors": [
      "Prof. Varsha R",
      "Prof. Supriya P"
    ]
  },
  {
    "floor": 7,
    "room": "FR-707",
    "professors": [
      "Prof. Lavanya B Koppal",
      "Dr. Seemanthini K"
    ]
  },
  {
    "floor": 7,
    "room": "FR-709",
    "professors": [
      "Prof. Suma T N",
      "Prof. Suprity Chakraborty"
    ]
  },
  {
    "floor": 7,
    "room": "FR-711",
    "professors": [
      "Prof. Asha G",
      "Prof. Amitha S"
    ]
  },
  {
    "floor": 7,
    "room": "FR-712",
    "professors": [
      "Prof. Syeeda Mujeebunnisa",
      "Dr. Shailashree K S"
    ]
  },
  {
    "floor": 7,
    "room": "FR-714",
    "professors": [
      "Dr. Prasad G R"
    ]
  },
  {
    "floor": 7,
    "room": "FR-715",
    "professors": [
      "Prof. Bhavyashree H L",
      "Prof. Shridevi A Desai",
      "Prof. Yashaswini B M",
      "Prof. Spoorti Admani"
    ]
  },
  {
    "floor": 7,
    "room": "FR-716",
    "professors": [
      "Prof. Yashaswi R",
      "Prof. Priyanka N",
      "Prof. Rutuparna N",
      "Prof. Nida Mohammadi"
    ]
  },
  {
    "floor": 7,
    "room": "FR-717",
    "professors": [
      "Prof. Upeksha Prasad G",
      "Prof. Renuka Devi K",
      "Prof. Prakruthi Pande",
      "Prof. Panchami P M"
    ]
  },
  {
    "floor": null,
    "room": "FR-01",
    "professors": [
      "Sangeetha S"
    ]
  },
  {
    "floor": null,
    "room": "FR-02",
    "professors": [
      "Dr. Renukadevi M N"
    ]
  },
  {
    "floor": null,
    "room": "FR-03",
    "professors": [
      "Tejashwini A G",
      "Medha Gourayya"
    ]
  },
  {
    "floor": null,
    "room": "MEL-SR 01",
    "professors": [
      "Dr. Gowrishankar"
    ]
  }
];

function floorKeyFor(floor: number | null): FloorKey | undefined {
  if (floor === 2) return "floor2";
  if (floor === 4) return "floor4";
  return undefined;
}

export const FACULTY_CABINS: FacultyCabin[] = source.map((cabin) => {
  const floorKey = floorKeyFor(cabin.floor);
  const nodeId = cabin.room.replaceAll("-", "_");
  const nodes = floorKey ? FLOORS[floorKey].nodes : [];
  const cluster = cabin.designation?.match(/Cluster ([A-E])/i)?.[1].toUpperCase();
  const hodNodeId = cluster ? HOD_NODE_BY_CLUSTER[cluster] : undefined;
  const clusterHodNode =
    floorKey && hodNodeId
      ? nodes.find(([id, , type]) => id === hodNodeId && type === "office")
      : undefined;
  const mapNode =
    nodes.find(([id, , type]) => id === nodeId && type === "s_room") ??
    nodes.find(([, label, type]) => label === cabin.room && type === "s_room");
  const destinationNodeId = mapNode?.[0] ?? clusterHodNode?.[0];
  const destinationLabel = clusterHodNode?.[1];
  const destination =
    floorKey && destinationNodeId
      ? encodePlaceId(floorKey, destinationNodeId)
      : undefined;

  return {
    ...cabin,
    destination,
    destinationLabel,
    mapStatus: destination ? "available" : "to_be_updated",
  };
});
