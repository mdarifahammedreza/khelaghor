import bcrypt from 'bcrypt';
import { PrismaClient, type BookingStatus, type PaymentStatus, type Sport } from '@prisma/client';

import { addDays, todayInDhaka, toDbDate } from '../src/lib/time';

const prisma = new PrismaClient();

const img = (id: string) => `https://images.unsplash.com/${id}?w=1200&q=75`;

const FOOTBALL_IMAGES = [
  img('photo-1574629810360-7efbbe195018'),
  img('photo-1529900748604-07564a03e7a6'),
  img('photo-1431324155629-1a6deb1dec8d'),
  img('photo-1551958219-acbc608c6377'),
  img('photo-1459865264687-595d652de67e'),
  img('photo-1517466787929-bc90951d0974'),
];
const CRICKET_IMAGES = [
  img('photo-1540747913346-19e32dc3e97e'),
  img('photo-1531415074968-036ba1b575da'),
  img('photo-1624526267942-ab0ff8a3e972'),
];
const BADMINTON_IMAGES = [img('photo-1626224583764-f87db24ac4ea')];

const imagesFor = (sport: Sport, offset: number) => {
  const list = sport === 'FOOTBALL' ? FOOTBALL_IMAGES : sport === 'CRICKET' ? CRICKET_IMAGES : BADMINTON_IMAGES;
  return [0, 1, 2].map((i) => list[(offset + i) % list.length]).filter((v, i, all) => all.indexOf(v) === i);
};

type TurfSeed = {
  name: string;
  area: string;
  address: string;
  sport: Sport;
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  description: string;
};

const TURFS: TurfSeed[] = [
  { name: 'Mirpur Kick Off Arena', area: 'Mirpur', address: 'Road 10, Section 2, Mirpur, Dhaka', sport: 'FOOTBALL', pricePerHour: 2000, openHour: 6, closeHour: 23, description: '7-a-side artificial grass football turf with floodlights, changing room and free drinking water.' },
  { name: 'Dhanmondi Goal Zone', area: 'Dhanmondi', address: 'Road 27 (old), Dhanmondi, Dhaka', sport: 'FOOTBALL', pricePerHour: 2500, openHour: 7, closeHour: 23, description: 'Rooftop 5-a-side turf in the heart of Dhanmondi. Shock-absorbing grass and night lights.' },
  { name: 'Uttara Sports Hub', area: 'Uttara', address: 'Sector 7, Uttara, Dhaka', sport: 'FOOTBALL', pricePerHour: 1800, openHour: 6, closeHour: 22, description: 'Wide 6-a-side ground near the Uttara lake. Parking and a small cafe on site.' },
  { name: 'Bashundhara Box Cricket', area: 'Bashundhara', address: 'Block C, Bashundhara R/A, Dhaka', sport: 'CRICKET', pricePerHour: 3000, openHour: 8, closeHour: 23, description: 'Netted box cricket arena with bowling machine on request. Great for office matches.' },
  { name: 'Mohammadpur Turf Ground', area: 'Mohammadpur', address: 'Iqbal Road, Mohammadpur, Dhaka', sport: 'FOOTBALL', pricePerHour: 1500, openHour: 6, closeHour: 22, description: 'Budget friendly 5-a-side football turf. Bibs and ball available for free.' },
  { name: 'Mirpur Smash Court', area: 'Mirpur', address: 'Section 6, Block D, Mirpur, Dhaka', sport: 'BADMINTON', pricePerHour: 1200, openHour: 6, closeHour: 23, description: 'Indoor wooden badminton court with good lighting. Rackets for rent.' },
  { name: 'Dhanmondi Cricket Nets', area: 'Dhanmondi', address: 'Satmasjid Road, Dhanmondi, Dhaka', sport: 'CRICKET', pricePerHour: 2200, openHour: 7, closeHour: 22, description: 'Two practice lanes and a mini pitch for 6-a-side cricket matches.' },
  { name: 'Uttara Shuttle House', area: 'Uttara', address: 'Sector 11, Uttara, Dhaka', sport: 'BADMINTON', pricePerHour: 1400, openHour: 7, closeHour: 23, description: 'Two indoor courts with air cooling. Shuttlecocks sold at the desk.' },
  { name: 'Bashundhara Champions Field', area: 'Bashundhara', address: 'Block G, Bashundhara R/A, Dhaka', sport: 'FOOTBALL', pricePerHour: 2800, openHour: 6, closeHour: 23, description: 'Full size 8-a-side premium turf with stands for friends and family.' },
  { name: 'Mohammadpur Night Cricket', area: 'Mohammadpur', address: 'Tajmahal Road, Mohammadpur, Dhaka', sport: 'CRICKET', pricePerHour: 2000, openHour: 15, closeHour: 23, description: 'Evening box cricket under bright floodlights. Tennis ball cricket only.' },
];

// Each entry becomes one booking. dayOffset is days from today (negative = past).
type BookingSeed = { turf: number; player: number; dayOffset: number; startHour: number; status: BookingStatus; payment?: PaymentStatus };

const BOOKINGS: BookingSeed[] = [
  // Past bookings
  { turf: 0, player: 0, dayOffset: -6, startHour: 18, status: 'COMPLETED', payment: 'VALID' },
  { turf: 1, player: 0, dayOffset: -4, startHour: 20, status: 'COMPLETED', payment: 'VALID' },
  { turf: 3, player: 1, dayOffset: -5, startHour: 17, status: 'COMPLETED', payment: 'VALID' },
  { turf: 5, player: 2, dayOffset: -3, startHour: 19, status: 'COMPLETED', payment: 'VALID' },
  { turf: 0, player: 1, dayOffset: -2, startHour: 21, status: 'COMPLETED', payment: 'VALID' },
  { turf: 8, player: 2, dayOffset: -1, startHour: 16, status: 'COMPLETED', payment: 'VALID' },
  { turf: 2, player: 0, dayOffset: -2, startHour: 10, status: 'CANCELLED', payment: 'FAILED' },
  { turf: 6, player: 1, dayOffset: -1, startHour: 9, status: 'APPROVED', payment: 'VALID' },
  // Upcoming bookings
  { turf: 0, player: 0, dayOffset: 1, startHour: 19, status: 'APPROVED', payment: 'VALID' },
  { turf: 1, player: 0, dayOffset: 2, startHour: 18, status: 'PAID', payment: 'VALID' },
  { turf: 4, player: 0, dayOffset: 3, startHour: 17, status: 'PENDING' },
  { turf: 3, player: 1, dayOffset: 1, startHour: 20, status: 'PAID', payment: 'VALID' },
  { turf: 5, player: 1, dayOffset: 4, startHour: 7, status: 'APPROVED', payment: 'VALID' },
  { turf: 8, player: 2, dayOffset: 2, startHour: 21, status: 'PAID', payment: 'VALID' },
  { turf: 9, player: 2, dayOffset: 5, startHour: 19, status: 'CANCELLED', payment: 'CANCELLED' },
  { turf: 7, player: 2, dayOffset: 6, startHour: 8, status: 'APPROVED', payment: 'VALID' },
  { turf: 2, player: 1, dayOffset: 3, startHour: 16, status: 'PAID', payment: 'VALID' },
];

async function main() {
  // Delete children first, then parents, so foreign keys don't block the delete.
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.turf.deleteMany();
  await prisma.user.deleteMany();

  const hash = (password: string) => bcrypt.hash(password, 10);

  const admin = await prisma.user.create({
    data: { name: 'KhelaGhor Admin', email: 'admin@khelaghor.dev', passwordHash: await hash('Admin@123'), role: 'ADMIN' },
  });
  const owners = [
    await prisma.user.create({ data: { name: 'Rafiq Hasan', email: 'owner@khelaghor.dev', passwordHash: await hash('Owner@123'), role: 'OWNER' } }),
    await prisma.user.create({ data: { name: 'Nusrat Jahan', email: 'owner2@khelaghor.dev', passwordHash: await hash('Owner@123'), role: 'OWNER' } }),
  ];
  const players = [
    await prisma.user.create({ data: { name: 'Tanvir Ahmed', email: 'player@khelaghor.dev', passwordHash: await hash('Player@123'), role: 'PLAYER' } }),
    await prisma.user.create({ data: { name: 'Sadia Islam', email: 'player2@khelaghor.dev', passwordHash: await hash('Player@123'), role: 'PLAYER' } }),
    await prisma.user.create({ data: { name: 'Imran Hossain', email: 'player3@khelaghor.dev', passwordHash: await hash('Player@123'), role: 'PLAYER' } }),
  ];

  const turfs = [];
  for (const [index, turf] of TURFS.entries()) {
    const owner = index % 2 === 0 ? owners[0] : owners[1];
    turfs.push(
      await prisma.turf.create({ data: { ...turf, ownerId: owner.id, images: imagesFor(turf.sport, index) } }),
    );
  }

  const today = todayInDhaka();
  for (const [index, seed] of BOOKINGS.entries()) {
    const turf = turfs[seed.turf];
    const date = toDbDate(addDays(today, seed.dayOffset));
    const holdUntil = seed.status === 'PENDING' ? new Date(Date.now() + 15 * 60 * 1000) : new Date(date);

    await prisma.booking.create({
      data: {
        playerId: players[seed.player].id,
        turfId: turf.id,
        date,
        startHour: seed.startHour,
        amount: turf.pricePerHour,
        status: seed.status,
        holdUntil,
        payments: seed.payment
          ? {
              create: {
                tranId: `KGSEED${String(index).padStart(4, '0')}`,
                valId: seed.payment === 'VALID' ? `SEEDVAL${index}` : null,
                amount: turf.pricePerHour,
                status: seed.payment,
                paidAt: seed.payment === 'VALID' ? new Date(date) : null,
                raw: { seed: true },
              },
            }
          : undefined,
      },
    });
  }

  console.log(`Seeded: 1 admin (${admin.email}), ${owners.length} owners, ${players.length} players, ${turfs.length} turfs, ${BOOKINGS.length} bookings`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
