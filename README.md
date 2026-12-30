# 🏙️ IsoCity Plus: Now With Consequences

The original IsoCity is a gorgeous little city builder. We just thought being mayor should be a bit harder. So now you've got banks, voters, angry drivers, noisy highways and airlines with opinions.

Build big. Borrow carefully. Try to get re-elected.

![A busy day in Port Sunshine](docs/screenshots/city.jpg)

> This is a fork of [amilich/isometric-city](https://github.com/amilich/isometric-city). All the beautiful art and the engine underneath are theirs. We added the headaches. 😄

## Pick your city

Go to Settings, hit Start New Game, and pick a starting map: New York City, Metro Boston, Metro London, San Francisco Bay, Istanbul, Seattle, Chicago, New Orleans, Hong Kong, Sydney, Detroit and Windsor, or a random one like before. Each city map comes in three sizes. The coastlines and rivers are simplified by hand, so think "you'll recognize it" and not "survey grade".

![All eleven starting maps](docs/screenshots/maps.jpg)

## What's new

- [Earn your skyline](#-earn-your-skyline)
- [Money doesn't grow on zoned land](#-money-doesnt-grow-on-zoned-land)
- [Banks and ballot boxes](#-banks-and-ballot-boxes)
- [Roads, turnpikes and trains](#-roads-turnpikes-and-trains)
- [Airports and marinas that grow up](#-airports-and-marinas-that-grow-up)
- [The big call: airline hub](#-the-big-call-airline-hub)
- [Bridges cost real money](#-bridges-cost-real-money)
- [Offers you maybe should refuse](#-offers-you-maybe-should-refuse)
- [Grow it, then keep it](#-grow-it-then-keep-it)
- [Just want to build?](#-just-want-to-build)
- [Easier on the eyes](#-easier-on-the-eyes)

## 🔒 Earn your skyline

You start with **$1,000,000** and big dreams. But nobody builds a stadium for a town of 40 people. The big stuff unlocks as your city grows, and once you've earned it, it stays unlocked.

![Locked buildings showing the population you need](docs/screenshots/locked.jpg)

| Population | What opens up |
| ---: | --- |
| 1,000 | Rail |
| 2,000 | Marinas and piers |
| 3,000 | Subway and museums |
| 4,000 | University |
| 8,000 | Stadiums |
| 10,000 | Amusement park |
| 12,000 | Airport |
| 25,000 | Space program |

## 💰 Money doesn't grow on zoned land

Taxes aren't the whole story anymore. Airports, seaports, stadiums, museums and train fares all bring money in. Buses lose it (sorry, buses). The Budget panel shows you exactly where it's all going.

![Budget panel with revenue, transit, turnpike and tolls](docs/screenshots/budget.jpg)

**Toll roads** are the classic politician move: quick cash today, grumpy drivers tomorrow. The longer the tolls stay up, the madder they get.

## 🗳️ Banks and ballot boxes

### Loans

Need cash? The bank will lend you up to **150% of your city's GDP**. What you pay depends on how your city is doing. Connections by land, sea and air get you a better rate. High unemployment, unhappy people and a pile of old debt get you a worse one.

### Elections

Every 4 game months (about 30 minutes at normal speed) voters decide if you stay. **Conservatives, Liberals and Moderates** each care about different things. Debt costs you votes, and it costs more the bigger it is and the longer you sit on it.

Before you borrow, the game tells you straight up what it'll do to your wallet and your chances.

![Election approval, loan terms and warnings](docs/screenshots/loans.jpg)

## 🚗 Roads, turnpikes and trains

Lay roads side by side and they merge into wide boulevards and highways. Paint any road as a **turnpike** and set your price from $1 to $5.

![A turnpike highway, a boulevard and a cross street](docs/screenshots/roads.jpg)

Turnpikes come with trade-offs:

- A higher price draws shops but chases industry away, and drivers hate it.
- A turnpike that **goes somewhere** (an airport, a marina, or past towers, offices and malls) helps business.
- A turnpike to nowhere just hurts.
- Homes right next to it get **noisy**. Help but annoy, just like real life.

**Trains matter too.** Get your residents close to rail and subway stations and you'll have cleaner air and happier people. Skip transit in a big city and you'll feel it.

## ✈️ Airports and marinas that grow up

Click an airport or marina to upgrade it, all the way to **level 5**. The population you need roughly doubles as you go, a bit like the jump from a regional airfield to a major hub.

![Upgrading an airport](docs/screenshots/airport.jpg)

| Level | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Airport needs | 12,000 | 25,000 | 45,000 | 70,000 | 100,000 |
| Airport upkeep per month | free | $800 | $1,800 | $3,200 | $5,000 |
| Marina needs | 2,000 | 8,000 | 18,000 | 35,000 | 60,000 |
| Marina upkeep per month | free | $300 | $700 | $1,200 | $1,900 |

Bigger ports earn more and grow your city faster. Airports push homes and shops, marinas push homes and industry. The catch: more smog, more crime, more fire risk and real upkeep bills.

## 🛫 The big call: airline hub

One day your phone might ring. An airline wants to make your city a hub, like Atlanta or JFK.

![Skyline Air offers to make your city a hub](docs/screenshots/hub.jpg)

Size isn't everything here. Airlines like cities that are **well connected**: roads to neighbors, rail and turnpike by the airport, a seaport, safe streets, low taxes and little debt. Say yes and your biggest airport earns 2.5x, with a lot more growth, smog and crime. Let the city slide and the airline might pack up and leave.

## 🌉 Bridges cost real money

The longer the bridge, the more each piece of it costs. A 2 tile hop is $2,800, 5 tiles is $10,000 and a full 10 tile span is $30,000. Rail bridges cost half again as much.

Want your money back? Grab the **Toll Bridge** tool ($2,000) and click a bridge. Click it again to take the toll off. Leave people a free way across and they grumble a little. Toll every crossing and you make more, but they grumble a lot. Turnpike bridges already pay, so you can't toll them twice.

## 🏭 Offers you maybe should refuse

Every so often somebody wants to build something big in your town and pay you every month for it. Pay is a slice of your city's GDP, and you only get asked if your city qualifies.

| Offer | Pay (share of monthly GDP) | What it does | You need |
| --- | --- | --- | --- |
| Nuclear Waste Dump | 30% | Environment -25, health -25, **forever** | 2,000 people, $200k GDP |
| Data Center | 20% | Environment -8, happiness -3 | 5,000 people, $750k GDP, safety 40 |
| Chemical Plant | 15% | Environment -15, health -10 | 3,000 people, environment 40 |
| Casino Resort | 12% | Safety -15 | 10,000 people, safety 45 |
| Space Port | 10% | Environment -10, education +25 | 20,000 people, $3M GDP, safety 50 |
| Regional Prison | 8% | Safety -8, happiness -5 | 3,000 people, safety 30 |
| Research Campus | 5% | Education +20 | 15,000 people, safety 55, health 40 |
| Research Hospital | 3% | Health +25 | 8,000 people, health 50, safety 40, environment 40 |

The catch:

- It lands on a **random spot**. You can't move it, bulldoze it or upgrade it.
- Voters care who said yes. A data center costs a Conservative government 3 approval points and a Liberal one 24. Lose an election with one in town and the new folks inherit the problem.
- The only way out is a **termination fee of 125% of GDP**, and it's the same deal for every offer. We use the best your GDP has been since you signed, so shrinking the town first won't get you a discount.
- The nuclear dump's damage stays even after you pay to get rid of it.

![A data center offer with the approval cost for each party](docs/screenshots/offer.jpg)

## 📉 Grow it, then keep it

Sprawl is the easy part. Every election the city gets checked over.

- If safety, health, education or environment is **under 30** you get a warning. Still under at the next election and people and businesses start packing up, faster each election you ignore it. Get it back to **35** and it stops. Towns under 2,000 people get a pass.
- Offers expect you to keep up your end. Fall below **80% of what it took to get asked** for two elections in a row and they walk out. You pay **150% of GDP** (what you can't cover becomes debt), the land is **ruined for good**, and nobody makes you another offer for three elections.

Safety, health and education are now rated where your people actually live and work, so empty land doesn't drag you down.

## 🧱 Just want to build?

Turn on **Free build** when you start a new city. Everything's unlocked and the money doesn't run out. No elections, loans, offers or airline hub. Those are things you earn or survive.

## 👀 Easier on the eyes

Close the minimap and the view overlay when they're in your way, and bring them back with one click. The tax slider is less twitchy, loan amounts use sliders, locked items are easy to read and long panels scroll.

![The city with the side panels tucked away](docs/screenshots/clean.jpg)

## 🛡️ Safe and private

- **No analytics or tracking.** We took it out. The game doesn't phone home.
- Next.js telemetry is switched off when you install.
- Packages are updated, security headers are on and imported cities get checked before they load.

## 🚀 Play it

You'll need Node.js 20.9 or newer.

```bash
git clone https://github.com/phablet4-coder/isocity-plus.git
```

```bash
cd isocity-plus
```

```bash
npm install
```

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). The theme park sibling, IsoCoaster, lives at [http://localhost:3000/coaster](http://localhost:3000/coaster).

## 💻 Play it on your computer

Windows and Mac installers are on the [Releases page](https://github.com/phablet4-coder/isocity-plus/releases) once published. The game asks before it ever checks for updates. [DESKTOP.md](DESKTOP.md) covers building them.

## 🌐 Put it online

Want friends to play it over the internet? [DEPLOY.md](DEPLOY.md) walks through hosting it on a VPS with HTTPS.

## 🚧 Still under construction

Honest list, because every city has potholes:

- Cars still drive both ways in every lane, even on your fancy highway.
- Upgraded airports and marinas earn more but look the same.
- Offered projects borrow art from other buildings, so a data center looks like a warehouse. The name over it gives it away.
- Loans never come due.
- No co-op for now. We pulled it out until there's our own small server for it (see `NOTES.md`).
- The new features are in IsoCity Plus, not IsoCoaster.
- Balance is still being tuned. If something feels too easy or too mean, that's good feedback.

## 🙌 Credits and license

Built on [IsoCity by amilich](https://github.com/amilich/isometric-city) with Next.js, TypeScript and HTML5 Canvas. Distributed under the MIT License, see `LICENSE`.
