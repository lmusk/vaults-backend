import {
  superAdminId,
  superPermissionId,
  customerPermissionId,
  wangPlayerId
} from '../config';
import {
  Permission,
  User,
  Sidebar,
  CurrencyList,
  PermissionPlayer,
  VAccount
} from '../models';

const permissions = [
  {
    title: 'superadmin',
    order: 0,
    parentId: '0',
    id: '9040680',
    _id: superPermissionId
  },
  {
    title: 'customer',
    order: 1,
    parentId: '0',
    id: '9040681',
    _id: customerPermissionId
  }
];

const permissionsPlayer = [
  {
    title: 'Business',
    id: '9040680',
    _id: superPermissionId
  },
  {
    title: 'Individual',
    id: '9040681',
    _id: customerPermissionId
  }
];

const currencies = [
  {
    currency: 'USDT',
    icon: 'cryptocurrency:usdt',
    order: 1,
    id: '11111'
  },
  {
    currency: 'USD',
    icon: 'cryptocurrency:usd',
    order: 2,
    id: '22222'
  },
  {
    currency: 'EUR',
    icon: 'cryptocurrency:eur',
    order: 3,
    id: '33333'
  },
  {
    currency: 'GBP',
    icon: 'cryptocurrency:usd',
    order: 4,
    id: '44444'
  },
  {
    currency: 'AUD',
    icon: 'cryptocurrency:usd',
    order: 5,
    id: '55555'
  },
  {
    currency: 'AED',
    icon: 'cryptocurrency:usd',
    order: 6,
    id: '66666'
  },
  {
    currency: 'INR',
    icon: 'cryptocurrency:usd',
    order: 6,
    id: '66666'
  }
];

const users = [
  {
    username: 'superadmin',
    email: 'superadmin@gmail.com',
    password: 'galaxy123$',
    firstname: 'super',
    lastname: 'admin',
    status: 'allow',
    mobilenumber: '1111111111',
    positiontaking: 1,
    isDelete: false,
    joinDevice: 'web',
    permissionId: superPermissionId,
    createdby: 'admin@gmail.com',
    id: 11111,
    ip: '127.0.0.1',
    _id: superAdminId
  }
];

const vaccounts = [
  {
    accountNumber: '98121001',
    name: 'SPACENET TRADETECH HK LIMITED',
    bank: 'PT DBS Bank Indonesia',
    swift: 'DBSBIDJA',
    currency: 'USD',
    balance: 10.34,
    playerId: wangPlayerId,
    createdAt: '2024-09-18T03:45:32.000+0000',
    updatedAt: '2024-09-18T03:45:32.000+0000',
    bankAddress:
      'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
    priority: true
  },
  {
    accountNumber: '98121002',
    name: 'String Metaverse Private Limited',
    bank: 'PT DBS Bank Indonesia',
    swift: 'DBSBIDJA',
    currency: 'USD',
    balance: 120.34,
    playerId: wangPlayerId,
    bankAddress:
      'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
    priority: false
  },
  // {
  //   accountNumber: '98122001',
  //   name: 'VAULTS CARDI INFORMATION TECHNOLOGY LLC',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 56.34,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false
  // },
  // {
  //   accountNumber: '98123001',
  //   name: 'LFG PROJECT MANAGEMENT',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 22.11,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false
  // },
  // // Newly added document
  // {
  //   accountNumber: '98123002',
  //   name: 'PINNACLE FINANCE AND TRADING LTD',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 22.11,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false,
  // },
  // {
  //   accountNumber: '98121003',
  //   name: 'STRING FINTECH HK LIMITED',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 93.78,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false
  // },
  // // Newly added document
  // {
  //   accountNumber: '98121004',
  //   name: 'KLING DIGITAL ASSETS FZCO',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 11.42,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false,
  // },
  // // Newly added document
  // {
  //   accountNumber: '98121005',
  //   name: 'SPACENET ENTERPRISES FZCO',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 2345.42,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false,
  // },
  // // Newly added document
  // {
  //   accountNumber: '98121006',
  //   name: 'String DePIN and AI LTD',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 2345.42,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false,
  // },
  // // Newly added document
  // {
  //   accountNumber: '98121007',
  //   name: 'String Digital Assets Ltd',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 657.67,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false,
  // },
  // // Newly added document
  // {
  //   accountNumber: '98121008',
  //   name: 'EXACT MEDIA LLC',
  //   bank: 'PT DBS Bank Indonesia',
  //   swift: 'DBSBIDJA',
  //   currency: 'USD',
  //   balance: 86.67,
  //   playerId: wangPlayerId,
  //   bankAddress:
  //     'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
  //   priority: false,
  // },
  // Newly added document
  {
    accountNumber: '98121009',
    name: 'DIGITAL EDGE TECHNOLOGIES PTE LTD',
    bank: 'PT DBS Bank Indonesia',
    swift: 'DBSBIDJA',
    currency: 'USD',
    balance: 987.67,
    playerId: wangPlayerId,
    bankAddress:
      'Capital Place Fl 15, Jl. Gatot Subroto No. 18, RT.6 / RW. 1, Kuningan, Mampang Prpt, Jakarta Selatan',
    priority: false,
  }
];

const sidebars: any[] = [
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/home',
    id: 11111,
    icon: 'tabler:smart-home',
    title: 'Home',
    status: true,
    pid: '0',
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/user_manage',
    id: 22222,
    icon: 'tabler:user',
    title: 'User Manage',
    status: true,
    pid: 0,
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/player_manage',
    id: 33333,
    icon: 'tabler:user',
    title: 'CA Partners',
    status: true,
    pid: 0,
    children: [],
    order: 2
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/ibanmanagement',
    id: 44444,
    icon: 'tabler:user',
    title: 'IBAN Management',
    status: true,
    pid: 0,
    children: [],
    order: 3
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/ibangroup',
    id: 55555,
    icon: 'tabler:user',
    title: 'IBAN Group',
    status: true,
    pid: 44444,
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/ibanaccounts',
    id: 55551,
    icon: 'tabler:user',
    title: 'IBAN Accounts',
    status: true,
    pid: 44444,
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/ibanmapping',
    id: 55552,
    icon: 'tabler:user',
    title: 'IBAN Mapping',
    status: true,
    pid: 44444,
    children: [],
    order: 2
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/ibangateway',
    id: 55553,
    icon: 'tabler:user',
    title: 'IBAN Gateways',
    status: true,
    pid: 44444,
    children: [],
    order: 3
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences',
    id: 66666,
    icon: 'tabler:user',
    title: 'Remitences',
    status: true,
    pid: 0,
    children: [],
    order: 4
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/dashboard',
    id: '66661',
    icon: 'tabler:user',
    title: 'Dashboard',
    status: true,
    pid: '66666',
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/transactions',
    id: '66662',
    icon: 'tabler:user',
    title: 'Transactions',
    status: true,
    pid: '66666',
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/fees',
    id: '67777',
    icon: 'tabler:cash-off',
    title: 'Fee Setup',
    status: true,
    pid: '66666',
    children: [],
    order: 2
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/feesetup/country',
    id: '67771',
    icon: 'tabler:list',
    title: 'Country List For Service',
    status: true,
    pid: '67777',
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/feesetup/pricing',
    id: '67772',
    icon: 'tabler:tag',
    title: 'Pricing Services Per Country',
    status: true,
    pid: '67777',
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/feesetup/mapping',
    id: '67773',
    icon: 'tabler:tag',
    title: 'Fee Setup Mapping',
    status: true,
    pid: '67777',
    children: [],
    order: 2
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/feesetup/common',
    id: '67774',
    icon: 'tabler:tag',
    title: 'Common Fee',
    status: true,
    pid: '67777',
    children: [],
    order: 3
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/settlement',
    id: '66664',
    icon: 'tabler:user',
    title: 'Settlement',
    status: true,
    pid: '66666',
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/channels',
    id: '66664',
    icon: 'tabler:user',
    title: 'Channels',
    status: true,
    pid: '66666',
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/channelSettlements',
    id: '66665',
    icon: 'tabler:user',
    title: 'Channel Settlements',
    status: true,
    pid: '66666',
    children: [],
    order: 2
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/remitences/currencySymbols',
    id: '66671',
    icon: 'tabler:user',
    title: 'Currency Symbols',
    status: true,
    pid: '66666',
    children: [],
    order: 3
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/fxmanage',
    id: '77777',
    icon: 'tabler:user',
    title: 'FX Info Manage',
    status: true,
    pid: '0',
    children: [],
    order: 5
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/fxmanage/liveRates',
    id: '77771',
    icon: 'tabler:user',
    title: 'Fx live Rates',
    status: true,
    pid: '77777',
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/fxmanage/infoChannels',
    id: '77772',
    icon: 'tabler:user',
    title: 'FX Info Channels',
    status: true,
    pid: '77777',
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/fxmanage/accountMapping',
    id: '77773',
    icon: 'tabler:user',
    title: 'FX Account Mapping',
    status: true,
    pid: '77777',
    children: [],
    order: 2
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/permission',
    id: '88888',
    icon: 'tabler:mail',
    title: 'Permissions',
    status: true,
    pid: '0',
    children: [],
    order: 6
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/setting',
    id: '99999',
    icon: 'tabler:settings',
    title: 'Setting',
    status: true,
    pid: '0',
    children: [],
    order: 7
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/setting/customerrole',
    id: '99991',
    icon: 'tabler:users-group',
    title: 'Customer Roles',
    status: true,
    pid: '99999',
    children: [],
    order: 0
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/setting/currencymanage',
    id: '99992',
    icon: 'tabler:settings',
    title: 'Currency',
    status: true,
    pid: '99999',
    children: [],
    order: 1
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/sidebar_manage',
    id: '10000',
    icon: 'tabler:shield',
    title: 'SideBar Manage',
    status: true,
    pid: '0',
    children: [],
    order: 8
  },
  {
    roles: {
      [superPermissionId]: true
    },
    navLink: '/kycmanager',
    id: '11000',
    icon: 'tabler:user',
    title: 'KYC',
    status: true,
    pid: '0',
    children: [],
    order: 9
  }
];

export const migratePermission = async (): Promise<boolean> => {
  await Permission.deleteMany({});
  await Permission.insertMany(permissions);
  return true;
};

export const migratePermissionPlayer = async (): Promise<boolean> => {
  await PermissionPlayer.deleteMany({});
  await PermissionPlayer.insertMany(permissionsPlayer);
  return true;
};

export const migrateUsers = async (): Promise<boolean> => {
  await User.deleteMany({});
  for (const i in users) {
    await User.create(users[i]);
  }
  return true;
};

export const migrateSidebars = async (): Promise<boolean> => {
  await Sidebar.deleteMany({});
  await Sidebar.insertMany(sidebars);
  return true;
};

export const migrateCurrencies = async (): Promise<boolean> => {
  await CurrencyList.deleteMany({});
  await CurrencyList.insertMany(currencies);
  return true;
};

export const migrateVAccounts = async (): Promise<boolean> => {
  await VAccount.deleteMany({});
  await VAccount.insertMany(vaccounts);
  return true;
};
