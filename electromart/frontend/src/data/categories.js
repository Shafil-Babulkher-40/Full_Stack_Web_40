// Files inside the "public" folder are used with a path that starts with /
export const categories = [
  {
    name: 'LED Lights', icon: '💡', image: 'https://m.media-amazon.com/images/I/61qD5wC1TuL._AC_UF894,1000_QL80_.jpg',
    description: 'Bulbs, battens and panels that cut your electricity bill.'
  },
  {
    name: 'Fans', icon: '🌀', image: 'https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcThskYpu9LndqF7Rag8HwCs0TH5_0LBldVj8yrC_5gXJ4t_UOsXxU_u6A1Y9USxO-5Qmf-a2yRkj3cQweEQE_-KTi-krkeXGRzmANrgqXfwLSYASMylnG7LeNnTzRDnxQQxlgKhyA&usqp=CAc',
    description: 'Ceiling, table and exhaust fans for every room.'
  },
  {
    name: 'Switches', icon: '🔘', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTauXxV41U5K2bftpkre2TLypyQZw-OpnEARyb84Nh44dR1jocF94-7OOM&s=10',
    description: 'Modular switches and sockets with a clean finish.'
  },
  {
    name: 'Wires and Cables', icon: '🔌', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQExF3wQqpJRrW6BIyk3bA6oF3J-1SM-2GzRaWWmQcqBQ&s=10',
    description: 'ISI marked copper wires for safe home wiring.'
  },
  {
    name: 'Electrical Tools', icon: '🛠️', image: 'https://static1.industrybuying.com/products/hand-tools/socket-sets-and-accessories/socket-sets/HAN.SOC.86631931_1692878683194.webp',
    description: 'Testers, multimeters and tool kits for electricians.'
  },
  {
    name: 'Circuit Breakers', icon: '⛔', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQV58gv_f4k-hMK4vj_Ue0SnuaIgjVSSx4SsrevqL2dRw&s=10',
    description: 'Isolators and changeover switches for main supply.'
  },
  {
    name: 'MCB and RCCB', icon: '🛡️', image: 'https://cdn.goodao.net/cncele/YCB7RL1-%E6%8B%B7%E8%B4%9D.jpg',
    description: 'Protect your home from overload and earth leakage.'
  },
  {
    name: 'Electrical Accessories', icon: '🧰', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTRK1eLvxwuOdmAkV1zTp_zC0AjGa-r9yo2LNxQ0PE--9onw287GA2EcTgM&s=10',
    description: 'Tapes, clips and small parts for every job.'
  },
  {
    name: 'Extension Boards', icon: '🔋', image: 'https://m.media-amazon.com/images/I/41p0Qm6xIqL._AC_UF1000,1000_QL80_.jpg',
    description: 'Surge protected multi-socket boards.'
  },
  {
    name: 'Power Supplies', icon: '⚡', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJapx6UIfFIGSMoSYW0NRA2ZZpUcbwWCx8XEmsg6w-EMIBapoJRGrmd90&s=10',
    description: 'SMPS units and fast chargers for devices and CCTV.'
  },
];

export const categoryNames = categories.map((c) => c.name);