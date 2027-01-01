import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaGlobe, FaExternalLinkAlt, FaSearch } from "react-icons/fa";

import amazonLogo from "../../assets/images/amazon_logo.png";
import flipkartLogo from "../../assets/images/Flipkart_logo1.png";
import pearsonLogo from "../../assets/images/Pearson_logo1.png";
import TataMcGrawHillLogo from "../../assets/images/Tata_Mc_GrawHill_logo.png";
import OreillyLogo from "../../assets/images/Oreilly_logo.png";
import OxfordLogo from "../../assets/images/Oxford_University_Press_Logo.png";
import PHILogo from "../../assets/images/PHI_Logo.png";
import SultanLogo from "../../assets/images/Sultan_Books_Logo.png";
import BPBLogo from "../../assets/images/BPB_logo.png";
import CengageLogo from "../../assets/images/Cengage_Logo.png";
import IndiaMartLogo from "../../assets/images/Indiamart_Logo.png";
import WileyLogo from "../../assets/images/Wiley_Logo.png";
import TPLogo from "../../assets/images/Thomsonpress_Logo.png";
import PenguinLogo from "../../assets/images/Penguin_Logo.png";
import HBRLogo from "../../assets/images/HBR_Logo.png";
import NAILogo from "../../assets/images/NewAgeInternational_Logo.webp";

const platforms = [
  { name: "Amazon", category: "Marketplace", logo: amazonLogo, url: "https://www.amazon.in/books-used-books-textbooks/b?ie=UTF8&node=976389031" },
  { name: "Flipkart", category: "Marketplace", logo: flipkartLogo, url: "https://www.flipkart.com/books" },
  { name: "Pearson", category: "Publisher", logo: pearsonLogo, url: "https://in.pearson.com/" },
  { name: "Tata McGraw-Hill", category: "Publisher", logo: TataMcGrawHillLogo, url: "https://www.mheducation.co.in/" },
  { name: "O'Reilly", category: "Tech Publisher", logo: OreillyLogo, url: "https://www.oreilly.com/search/?q=*&order_by=_oreilly_popularity&rows=100" },
  { name: "Oxford University Press", category: "Academic", logo: OxfordLogo, url: "https://india.oup.com/" },
  { name: "PHI Learning", category: "Academic", logo: PHILogo, url: "https://www.phindia.com/" },
  { name: "Sultan Chand & Sons", category: "Academic", logo: SultanLogo, url: "https://www.sultanchandandsons.com/" },
  { name: "BPB Publications", category: "Tech Publisher", logo: BPBLogo, url: "https://in.bpbonline.com/" },
  { name: "Cengage", category: "Academic", logo: CengageLogo, url: "https://www.cengage.co.in/" },
  { name: "IndiaMART", category: "Bulk Supplier", logo: IndiaMartLogo, url: "https://dir.indiamart.com/impcat/books.html" },
  { name: "Wiley India", category: "Publisher", logo: WileyLogo, url: "https://www.wileyindia.com/" },
  { name: "ThomsonPress", category: "Publisher", logo: TPLogo, url: "https://www.thomsonpress.com/books.html" },
  { name: "Penguin India", category: "Publisher", logo: PenguinLogo, url: "https://www.penguin.co.in/" },
  { name: "Harvard Business Review", category: "Research", logo: HBRLogo, url: "https://store.hbr.org/books/" },
  { name: "New Age International", category: "Academic", logo: NAILogo, url: "https://newagepublishers.com/servlet/nasublist?flag=B" },
];

function AdmSearchBookOnline() {
  const [query, setQuery] = useState("");
  const filtered = platforms.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="lms-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <FaGlobe className="h-4 w-4" />
            </span>
            Online Book Directory
          </h1>
          <p className="lms-page-subtitle">
            Quick procurement links to trusted academic publishers and bookstores.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Filter publishers…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="lms-input pl-9"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((platform, index) => (
          <motion.a
            key={platform.name}
            href={platform.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.03, 0.25) }}
            className="group lms-card-hover flex flex-col justify-between p-5"
          >
            <div
              className="flex h-24 items-center justify-center rounded-xl p-4 border border-slate-200 dark:border-[#464646] shadow-sm"
              style={{ backgroundColor: "#FFFFFF" }}
            >
              <img
                src={platform.logo}
                alt={`${platform.name} Logo`}
                loading="lazy"
                className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>
            <div className="mt-4 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                  {platform.category}
                </span>
                <h3 className="mt-1.5 truncate text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {platform.name}
                </h3>
              </div>
              <FaExternalLinkAlt className="mb-1 h-3 w-3 shrink-0 text-slate-400 group-hover:text-blue-600" />
            </div>
          </motion.a>
        ))}
      </div>
    </motion.div>
  );
}

export default AdmSearchBookOnline;
