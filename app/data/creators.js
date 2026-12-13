export const CATEGORIES = [
  { id: "health", label: "Health & Wellness", icon: "🌱" },
  { id: "cosmetics", label: "Cosmetics & Beauty", icon: "💄" },
  { id: "apparel", label: "Apparel & Fashion", icon: "👕" },
  { id: "apps", label: "Apps & Digital Services", icon: "📱" },
  { id: "food", label: "Food & Beverage", icon: "🥘" },
  { id: "pets", label: "Pets", icon: "🐾" },
  { id: "children", label: "Children & Family", icon: "👨‍👩-👧" },
  { id: "tech", label: "Technology & Gadgets", icon: "⚙️" },
  { id: "home", label: "Home & Lifestyle", icon: "🏠" },
];

// Set to true to show creators' Instagram handles and profile links again
export const SHOW_CREATOR_INSTAGRAM = false;

export const CATEGORIES_WITH_ALL = [
  { id: "all", label: "All Creators", icon: "✨" },
  ...CATEGORIES,
];

export const getAvatarUrl = (url) => {
  if (!url) return "";
  if (url.includes("imagekit.io")) {
    if (url.includes("/tr:")) return url;
    return url.replace("imagekit.io/xmlyox01a/", "imagekit.io/xmlyox01a/tr:w-200,h-200,fo-face/");
  }
  return url;
};

export const CREATORS = [
  {
    name: "Achita Goswami",
    firstName: "Achita",
    followers: "15.9K",
    niche: "Lifestyle • Home • Food",
    handle: "@insta_freude_edit",
    instagram: "https://www.instagram.com/insta_freude_edit/",
    category: "tech",
    categoryName: "Technology & Gadgets",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/06_insta-freude-edit.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Achita%20Goswami%20(insta_freude_edit)/Achita%20Goswami%202%20Indian%20Coffee%20Festival%20.mp4",
      "https://ik.imagekit.io/xmlyox01a/Achita%20Goswami%20(insta_freude_edit)/Achita%20Goswami%201%20multi-designer%20store%20brief.mp4"
    ],
  },
  {
    name: "Aishwarya Batchu",
    firstName: "Aishwarya",
    followers: "3.0K",
    niche: "Fashion • Lifestyle • Food",
    handle: "@aishwarya_batchu",
    instagram: "https://www.instagram.com/aishwarya_batchu/",
    category: "food",
    categoryName: "Food & Beverage",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/08_aishwarya-batchu.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Aishwarya%20Batchu/aishwarya2%20Shop,%20show%20my%20code%20AISLL%20&%20enjoy%201%20free%20product%20@newme.mp4",
      "https://ik.imagekit.io/xmlyox01a/Aishwarya%20Batchu/aishwarya3%20@gehen_saree.mp4",
      "https://ik.imagekit.io/xmlyox01a/Aishwarya%20Batchu/aishwarya%20Honored%20to%20be%20at%20the%20launch%20of%20the%20all-new%20BMW%20X3%20at%20KUN%20Exclusive.mp4"
    ],
  },
  {
    name: "Akanksha Choudhary",
    firstName: "Akanksha",
    followers: "2.8M",
    niche: "Artist • Home & Lifestyle",
    handle: "@akankshachoudhary_official",
    instagram: "https://www.instagram.com/akankshachoudhary_official/?g=5",
    category: "home",
    categoryName: "Home & Lifestyle",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/07_akankshachoudhary_official.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Akanksha%20Choudhary_/Akanksha%20Choudhary%203%20Magic%20facewash%20for%20Bright%20&%20tan%20free%20skin%20.mp4",
      "https://ik.imagekit.io/xmlyox01a/Akanksha%20Choudhary_/Akanksha%20Choudhary%201%20Less%20hair%20fall%20More%20confidence.mp4",
      "https://ik.imagekit.io/xmlyox01a/Akanksha%20Choudhary_/Akanksha%20Choudhary%202%20very%20adventure%20starts%20with%20being%20prepared%20My%20plush%20pads.mp4"
    ],
  },
  {
    name: "Divyang",
    firstName: "Divyang",
    followers: "1.2K",
    niche: "Beauty • Fashion • Lifestyle",
    handle: "@divyangxisrani",
    instagram: "https://www.instagram.com/divyangxisrani/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/03_divyangxisrani.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Divyang_/Divyang%201%20IPL%20Green%20Ball%20contest.mp4",
      "https://ik.imagekit.io/xmlyox01a/Divyang_/Divyang%202%20Spykar%20latest%20Collection.mp4"
    ],
  },
  {
    name: "Hasti",
    firstName: "Hasti",
    followers: "3.6K",
    niche: "Food • Lifestyle",
    handle: "@theprettygrid_",
    instagram: "https://www.instagram.com/theprettygrid_/",
    category: "food",
    categoryName: "Food & Beverage",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/10_theprettygrid_.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Hasti%20(theprettygrid)/Hasti%201%20South%20Indian%20flavours,%20made%20the%20traditional%20way.mp4",
      "https://ik.imagekit.io/xmlyox01a/Hasti%20(theprettygrid)/Hasti%202%20from%20Indo-Western%20styles%20to%20kurta%20sets,%20Aarhham%20Boutique.mp4"
    ],
  },
  {
    name: "Karnav Shah",
    firstName: "Karnav",
    followers: "1.3K",
    niche: "Lifestyle and Travel",
    handle: "@itskarnavshah",
    instagram: "https://www.instagram.com/itskarnavshah/",
    category: "apps",
    categoryName: "Apps & Digital Services",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/08_itskarnavshah.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Karnav%20Shah/Karnav%20Shah%201.mp4",
      "https://ik.imagekit.io/xmlyox01a/Karnav%20Shah/Karnav%20Shah%202.mp4"
    ],
  },
  {
    name: "Manaswini",
    firstName: "Manaswini",
    followers: "1.7K",
    niche: "Beauty • Skincare • Jewelry",
    handle: "@mostlypretty_",
    instagram: "https://www.instagram.com/mostlypretty_/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/01_mostlypretty-.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Manaswini%20(mostlypretty)/Manaswini%203%20Thai%20Aqua%20_%20fresh,%20crisp,%20and%20perfect%20for%20everyday%20wear.mp4",
      "https://ik.imagekit.io/xmlyox01a/Manaswini%20(mostlypretty)/Manaswini%202%20Multi%20tempurature%20hair%20straightener%20.mp4",
      "https://ik.imagekit.io/xmlyox01a/Manaswini%20(mostlypretty)/Manaswini%201%20waterfull%20Tone-up%20Sunscreen.mp4"
    ],
  },
  {
    name: "Nikita Dhingra",
    firstName: "Nikita",
    followers: "30K",
    niche: "Food & Lifestyle Blogger",
    handle: "@hyd_and_me",
    instagram: "https://www.instagram.com/hyd_and_me/",
    category: "food",
    categoryName: "Food & Beverage",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/07_hyd-and-me.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Nikita%20Dhingra%20(hyd_and_me)/Nikita%20Dhingra%202%20limelightdiamonds%20is%20one%20of%20the%20most%20trusted%20and%20largest%20lab%20grown%20diamond%20jewellery%20brand%20.mp4",
      "https://ik.imagekit.io/xmlyox01a/Nikita%20Dhingra%20(hyd_and_me)/Nikita%20Dhingra%203%20rangdecore.mp4",
      "https://ik.imagekit.io/xmlyox01a/Nikita%20Dhingra%20(hyd_and_me)/Nikita%20Dhingra%201%20Be%20it%20their%20sarees,%20lehengas,%20blouse,%20suits,%20Indo%20western,%20it%20caters%20to%20a%20wide%20variety%20of%20choices.mp4"
    ],
  },
  {
    name: "Pooja Reddy",
    firstName: "Pooja",
    followers: "48.9K",
    niche: "Fashion • Beauty • Lifestyle",
    handle: "@poojareddyy24",
    instagram: "https://www.instagram.com/poojareddyy24/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/03_poojareddyy24.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Pooja%20Reddy/Pooja%20Reddy%203%20Adding%20Superyou%20Pro%20fermented%20yeast%20protein%20into%20everyday%20recipes.mp4",
      "https://ik.imagekit.io/xmlyox01a/Pooja%20Reddy/Pooja%20Reddy%202%20gocolors%20collection.mp4",
      "https://ik.imagekit.io/xmlyox01a/Pooja%20Reddy/Pooja%20Reddy%201%20Most%20acne%20routines%20go%20full%20attack_%20but%20your%20skin%20just%20needed%20balance.mp4"
    ],
  },
  {
    name: "Dristi Paul",
    firstName: "Dristi",
    followers: "55.7K",
    niche: "Beauty • Lifestyle • Fashion",
    handle: "@dristipaul___18",
    instagram: "https://www.instagram.com/dristipaul___18/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "https://ik.imagekit.io/xmlyox01a/creator%20images/01_dristipaul___18.png",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Your%20Skincare%20Therapist%20(%20Dristi%20Paul)/Your%20Skincare%20Therapist%20(%20Dristi%20Paul)%203%20Red%20because%20I%20came%20to%20steal%20the%20spotlight..mp4",
      "https://ik.imagekit.io/xmlyox01a/Your%20Skincare%20Therapist%20(%20Dristi%20Paul)/Your%20Skincare%20Therapist%20(%20Dristi%20Paul)%201%20The%20L_Or%C3%A9al%20Professionnel%20Serioxyl%20Advanced%20Hair%20Growth%20Serum%20is%20one%20step%20I%20never%20skip.mp4"
    ],
  },
  {
    name: "Mansi Soni",
    followers: "2700",
    niche: "Beauty & Fashion",
    handle: "@Mansi___soni___",
    instagram: "https://www.instagram.com/mansi___soni___/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Mansi%20Soni/Mansi%20soni%201%20Everyday%20hydration%20made%20simple.mp4?updatedAt=1786174974308",
      "https://ik.imagekit.io/xmlyox01a/Mansi%20Soni/Mansi%20soni%202%20Your%20scalp%20is%20an%20extension%20of%20your%20skin,%20so%20why%20aren_t%20you%20treating%20it%20like%20one%20.mp4?updatedAt=1786174971251",
      "https://ik.imagekit.io/xmlyox01a/Mansi%20Soni/Mansi%20soni%203%20One%20capsule%20closer%20to%20brighter,%20smoother-looking%20skin.mp4?updatedAt=1786174972691"
    ],
  },
  {
    name: "Esha Hindocha",
    followers: "124k",
    niche: "Travel",
    handle: "@eshaisthename",
    instagram: "https://www.instagram.com/eshaisthename/",
    category: "home",
    categoryName: "Home & Lifestyle",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Esha%20Hindocha/Esha%20Hindocha%201.jpg?updatedAt=1786174851417",
      "https://ik.imagekit.io/xmlyox01a/Esha%20Hindocha/Esha%20Hindocha%20Tiruna%204%20travels%20.mp4?updatedAt=1786174859614",
      "https://ik.imagekit.io/xmlyox01a/Esha%20Hindocha/Esha%20Hindocha2.jpg?updatedAt=1786174853228",
      "https://ik.imagekit.io/xmlyox01a/Esha%20Hindocha/Esha%20Hindocha3.jpg?updatedAt=1786174853424"
    ],
  },
  {
    name: "Sanju Choudhary",
    followers: "11k",
    niche: "UGC | Fashion | lifestyle | Beauty",
    handle: "@sanju.choudhary0683",
    instagram: "https://www.instagram.com/sanju.choudhary0683/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Sanju%20Choudhary/Sanju%20Choudhary%201%20Fit%20check.mp4?updatedAt=1786175371274",
      "https://ik.imagekit.io/xmlyox01a/Sanju%20Choudhary/Sanju%20Choudhary%202%20Office%20Fit.mp4?updatedAt=1786175371082"
    ],
  },
  {
    name: "Sadhavi Siddhi",
    followers: "960",
    niche: "Beauty & Fashion",
    handle: "@___tevvy__cahya___",
    instagram: "https://www.instagram.com/___tevvy__cahya___/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Sadhavi%20Siddhi/Sadhavi%20Siddhi%201.webp?updatedAt=1786175312065",
      "https://ik.imagekit.io/xmlyox01a/Sadhavi%20Siddhi/Sadhavi%20Siddhi2.webp?updatedAt=1786175312327",
    ],
  },
  {
    name: "Tooba Waqar",
    followers: "279",
    niche: "Kids & Family",
    handle: "@_raisingroo",
    instagram: "https://www.instagram.com/raisingrooted.kids/",
    category: "children",
    categoryName: "Children & Family",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Tooba%20Waqar/Tooba%20Waqar-1.mp4?updatedAt=1797148182513",
      "https://ik.imagekit.io/xmlyox01a/Tooba%20Waqar/Tooba%20Waqar-2.mp4?updatedAt=1797148182262",
      "https://ik.imagekit.io/xmlyox01a/Tooba%20Waqar/Tooba%20Waqar-3.mp4?updatedAt=1797148179983"
    ],
  },
  {
    name: "Sakshi Kolhe",
    followers: "227",
    niche: "Beauty & Fashion",
    handle: "@sakspeare",
    instagram: "https://www.instagram.com/sakspeare/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Sakshi%20Kolhe/Sakshi%20Kolhe%201%20prntyrestypj_s%20from%20meesho.mp4?updatedAt=1786175057952",
      "https://ik.imagekit.io/xmlyox01a/Sakshi%20Kolhe/Sakshi%20Kolke%202%20Deconstruct%20sunscreen%20from%20sun%20damage.mp4?updatedAt=1786175056387",
      "https://ik.imagekit.io/xmlyox01a/Sakshi%20Kolhe/Sakshi%20kolke%203%20whats%20on%20your%20mind.mp4?updatedAt=1786175055368"
    ],
  },
  {
    name: "Mukta DS",
    followers: "675",
    niche: "Beauty & Fashion",
    handle: "@mukta.ugc",
    instagram: "https://www.instagram.com/with_mukta/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Mukta%20DS_/Mukta%20D%20S%202%20Penta%20Omega.mp4?updatedAt=1786175012580",
      "https://ik.imagekit.io/xmlyox01a/Mukta%20DS_/Mukta%20D%20S%203%20Chaotic%20outfit%20check.mp4?updatedAt=1786175008145",
      "https://ik.imagekit.io/xmlyox01a/Mukta%20DS_/Mukta%20DS%201%20Glowmonk%20sunscreen.mp4?updatedAt=1786175012854"
    ],
  },
  {
    name: "Dr. Suhaila",
    followers: "9382",
    niche: "Beauty & Fashion",
    handle: "@glowmiere.tales",
    instagram: "https://www.instagram.com/glowmiere.tales/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Dr.%20Suhaila_/Dr%20Suhaila%203%20Amazonic%20Kajal%20is%20my%20lifesaver%20in%20this%20crazy%20weather.mp4?updatedAt=1786175271672",
      "https://ik.imagekit.io/xmlyox01a/Dr.%20Suhaila_/Dr.%20Suhaila%201%20Tried%20the%20Venus%20Glow%20Regimen%20Kit%20.mp4?updatedAt=1786175274642",
      "https://ik.imagekit.io/xmlyox01a/Dr.%20Suhaila_/Dr.%20Suhaila%202%20hair%20fall,%20dandruff%20.mp4?updatedAt=1786175275232"
    ],
  },
  {
    name: "Shubhi",
    followers: "148K",
    niche: "Beauty, Lifestyle & Fun",
    handle: "@shubhisrivastava__",
    instagram: "https://www.instagram.com/shubhisrivastava__/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Shubhi%20(shubhisrivastava)_/Shubhi%20Srivastava%201%20Shopsy%20feels%20sooo%20affordable%20And%20the%20fun%20part.mp4?updatedAt=1786175410651",
      "https://ik.imagekit.io/xmlyox01a/Shubhi%20(shubhisrivastava)_/Shubhi%20Srivastava%202%20Tan%20remover.mp4?updatedAt=1786175441267",
      "https://ik.imagekit.io/xmlyox01a/Shubhi%20(shubhisrivastava)_/Shubhi%20Srivastava%203%20Hyphen_s%20moisturizerforoilyskin.mp4?updatedAt=1786175438944",
      "https://ik.imagekit.io/xmlyox01a/Shubhi%20(shubhisrivastava)_/Shubhi%20Srivastava%204.mp4?updatedAt=1786175435950"
    ],
  },
  {
    name: "Kalpana Yadav",
    followers: "5200",
    niche: "Beauty, Fashion & Lifestyle",
    handle: "@kalpanakpmn",
    instagram: "https://www.instagram.com/kalpanakpmn/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Kalpana%20yadav%20(Kalpanakpnm)/Kalpana%20yadav%201%20V%20acre%20sun%20screen.mp4?updatedAt=1786174920164",
      "https://ik.imagekit.io/xmlyox01a/Kalpana%20yadav%20(Kalpanakpnm)/Kalpana%20yadav%202%20Red%20Border%20Golden%20Tissue%20Saree%20under%20400.mp4?updatedAt=1786174925961",
      "https://ik.imagekit.io/xmlyox01a/Kalpana%20yadav%20(Kalpanakpnm)/Kalpana%20Yadav%203%20Bellavita%20Dance%20%20Challenge%20&%20the%20vibe%20is%20absolutely%20insane.mp4?updatedAt=1786174925400"
    ],
  },
  {
    name: "Saraswathi Yenamalla",
    followers: "354",
    niche: "Lifestyle",
    handle: "@saraswathi_yenamalla",
    instagram: "https://www.instagram.com/saraswathi_yenamalla/",
    category: "home",
    categoryName: "Home & Lifestyle",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Saraswati%20yenamalla/Saraswati%20Yenamalla-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Saraswati%20yenamalla/Saraswati%20Yenamalla-2.mp4"
    ],
  },
  {
    name: "Vedika Dixit",
    followers: "9538",
    niche: "Fashion, Beauty, Life style",
    handle: "@vedikadixitt",
    instagram: "https://www.instagram.com/vedikadixitt/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Vedika%20dixit/Vedika%20Dixit%201%20Mom%20was%20right%20about%20hair%20oil%20all%20along!.mp4",
      "https://ik.imagekit.io/xmlyox01a/Vedika%20dixit/Vedika%20Dixit%202%20My%20most%20loved%20products%20which%20you%20can%20buy%20from%20Nykaa%20hot%20pink%20sale%20at%20good%20discount.mp4",
      "https://ik.imagekit.io/xmlyox01a/Vedika%20dixit/Vedika%20Dixit%203%20I%20can%20do%20my%20full%20face%20of%20makeup%20with%20just%20one%20product.mp4",
      "https://ik.imagekit.io/xmlyox01a/Vedika%20dixit/Vedika%20Dixit%204%20fav%20on%20the%20list%20mydoto_life%20bag.mp4"
    ],
  },
  {
    name: "Arpita Diya Roy",
    followers: "30.8 K",
    niche: "Lifestyle- Model- Creator",
    handle: "@_missroy_official",
    instagram: "https://www.instagram.com/_missroy_official/",
    category: "home",
    categoryName: "Home & Lifestyle",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Arpita%20Diya%20Roy/Arpita%20Diya%20Roy%201%20___________%20_________%20____%20______.mp4?updatedAt=1786175230686",
      "https://ik.imagekit.io/xmlyox01a/Arpita%20Diya%20Roy/Arpita%20Diya%20Roy%202%20UrbanYOG%207-in-1%20Trimmer%20for%20Women%20for%20quick,%20convenient%20at-home%20grooming.mp4?updatedAt=1786175231035",
      "https://ik.imagekit.io/xmlyox01a/Arpita%20Diya%20Roy/Arpita%20Diya%20Roy%203%20fashion%20shoot.mp4?updatedAt=1786175235807"
    ],
  },
  {
    name: "Vaishnavi",
    followers: "6338",
    niche: "Lifestyle | Aesthetics | Fashion",
    handle: "@stylebyvaish",
    instagram: "https://www.instagram.com/stylebyvaish/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Vaishnavi%20(stylebyvaish)/Vaishnavi%201.mp4?updatedAt=1786175474563",
      "https://ik.imagekit.io/xmlyox01a/Vaishnavi%20(stylebyvaish)/Vaishnavi%202%20.mp4?updatedAt=1786175475791"
    ],
  },
  {
    name: "Shravanasandhya",
    followers: "116k",
    niche: "Beauty.Fashion.Lifestyle",
    handle: "@shravanasandhya7",
    instagram: "https://www.instagram.com/shravanasandhya7/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Shravanasandhya/Shravanasandhya%201%20setter%20and%20blotter%20gel%20compact.mp4",
      "https://ik.imagekit.io/xmlyox01a/Shravanasandhya/Shravanasandhya%202%20gold%20jewellery%20offers%20on%20swarna%20kanchi.mp4",
      "https://ik.imagekit.io/xmlyox01a/Shravanasandhya/Shravanasandhya%203%20Plix%20flaxseed%20shampoo%20&%20conditioner.mp4"
    ],
  },
  {
    name: "Debashrita Chakraborty",
    followers: "1727",
    niche: "Makeup | Skincare | UGC",
    handle: "@debashrita.xoxo",
    instagram: "https://www.instagram.com/debashrita.xoxo/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Debashrita%20Chakraborty/Debashrita%20Chakraborty%201%20You%20have%20to%20try%20@dotandkey.skincare%20_s%20watermelon%20sunscreen.mp4?updatedAt=1786174809004",
      "https://ik.imagekit.io/xmlyox01a/Debashrita%20Chakraborty/Debashrita%20Chakraborty%202%20atulyaofficial%20Glass%20Skin%20Goals!%20Because%20your%20glow%20deserves.mp4?updatedAt=1786174808822",
      "https://ik.imagekit.io/xmlyox01a/Debashrita%20Chakraborty/Debashrita%20Chakraborty%203.mp4?updatedAt=1786174807996"
    ],
  },
  {
    name: "Sindhura Reddy",
    followers: "15.8k",
    niche: "Fashion | beauty | lifestyle",
    handle: "@ssstylestories",
    instagram: "https://www.instagram.com/ssstylestories/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Sindhura%20Reddy/Sindhura%20Reddy%201%20new%20AZORTE%20collection%20is%20here.mp4?updatedAt=1786175183780",
      "https://ik.imagekit.io/xmlyox01a/Sindhura%20Reddy/Sindhura%20Reddy%202%20Butterfly%20pea%20flower%20tea%20caffeine-free,%20zero%20calories,%20and%20naturally%20refreshing.%20Brew%20it,%20ice%20it,%20and%20enjoy..mp4?updatedAt=1786175180736",
      "https://ik.imagekit.io/xmlyox01a/Sindhura%20Reddy/Sindhura%20Reddy%203%20gocolors%20flagship%20store%20at%20Sanath%20Nagar,%20Hyderabad%20and%20honestly_.mp4?updatedAt=1786175183894"
    ],
  },
  {
    name: "Aurelia Menezes",
    followers: "10.2k",
    niche: "Beauty | Lifestyle",
    handle: "@aureliamnz",
    instagram: "https://www.instagram.com/aureliamnz/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Aurelia%20Menezes_/Aurelia%20Menezes%201%20The%20jewellery%20every%20Pinterest%20girl%20needs..mp4?updatedAt=1786174768102",
      "https://ik.imagekit.io/xmlyox01a/Aurelia%20Menezes_/Aurelia%20Menezes%202%20.mp4?updatedAt=1786174772245"
    ],
  },
  {
    name: "Asra Qureshi",
    followers: "35",
    niche: "Visual Storytelling | UGC",
    handle: "@moonlitstudio.creates",
    instagram: "https://www.instagram.com/moonlitstudio.creates/",
    category: "",
    categoryName: "",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Asra%20Qureshi/Asra%20Qureshi_%20The%20Moonlit%20Studio-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Asra%20Qureshi/Asra%20Qureshi_%20The%20Moonlit%20Studio-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Asra%20Qureshi/Asra%20Qureshi_%20The%20Moonlit%20Studio-3.mp4"
    ],
  },
  {
    name: "Divyanshi Jain",
    followers: "2063",
    niche: "Beauty • Fashion • Lifestyle",
    handle: "@divyanshiithisside",
    instagram: "https://www.instagram.com/divyanshiithisside/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Divyanshi%20Jain/Divyanshi%20Jain-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Divyanshi%20Jain/Divyanshi%20Jain-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Divyanshi%20Jain/Divyanshi%20Jain-3.mp4"
    ],
  },
  {
    name: "Priya Vadlamani",
    followers: "",
    niche: "",
    handle: "@priyavadllamani",
    instagram: "https://www.instagram.com/priyavadllamani/",
    category: "",
    categoryName: "",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Priya%20Vadilamani/Priya%20Vadilamani-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Priya%20Vadilamani/Priya%20Vadilamani-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Priya%20Vadilamani/Priya%20Vadilamani-3.mp4"
    ],
  },
  {
    name: "Ruby Chauhan",
    followers: "3320",
    niche: "Reels | UGC | Brand Collaborations",
    handle: "@asli_ruby",
    instagram: "https://www.instagram.com/asli_ruby/",
    category: "",
    categoryName: "",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Ruby%20Chauhan/Ruby%20Chauhan-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Ruby%20Chauhan/Ruby%20Chauhan-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Ruby%20Chauhan/Ruby%20Chauhan-3.mp4"
    ],
  },
  {
    name: "Siri",
    followers: "758",
    niche: "Skincare | Fashion | beauty",
    handle: "@ugcbysirii",
    instagram: "https://www.instagram.com/ugcbysirii/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Siri/Siri-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Siri/Siri-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Siri/Siri-3.mp4"
    ],
  },
  {
    name: "Soja",
    followers: "13.2k",
    niche: "Beauty & Fashion",
    handle: "@life_with_soja",
    instagram: "https://www.instagram.com/life_with_soja/",
    category: "cosmetics",
    categoryName: "Cosmetics & Beauty",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Soja/Soja-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Soja/Soja-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Soja/Soja-3.mp4",
      "https://ik.imagekit.io/xmlyox01a/Soja/Soja-4.mp4"
    ],
  },
  {
    name: "Steffi Rose Joseph Arjun",
    followers: "43.4k",
    niche: "Indian Saree Drapes | Fashion",
    handle: "@steffirosejoseph",
    instagram: "https://www.instagram.com/steffirosejosepharjun/",
    category: "apparel",
    categoryName: "Apparel & Fashion",
    avatar: "",
    videos: [
      "https://ik.imagekit.io/xmlyox01a/Steffi%20Rose%20Joseph%20Arjun/Steffi%20Rose%20Joseph%20Arjun-1.mp4",
      "https://ik.imagekit.io/xmlyox01a/Steffi%20Rose%20Joseph%20Arjun/Steffi%20Rose%20Joseph%20Arjun-2.mp4",
      "https://ik.imagekit.io/xmlyox01a/Steffi%20Rose%20Joseph%20Arjun/Steffi%20Rose%20Joseph%20Arjun-3.mp4"
    ],
  },
];
