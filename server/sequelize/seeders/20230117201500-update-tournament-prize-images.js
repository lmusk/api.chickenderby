/* eslint-disable max-len */
const moment = require('moment-timezone');

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const tournaments = [{
      url: 'streaking-chickens',
      description: `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens in the Streaking Chickens tournament.\n
This week (UTC ${moment.utc(isProduction ? '2022-09-13' : '2022-09-09').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-09-19' : '2022-09-15').endOf('day').format('HH:mm Do MMMM')}) each time your chicken finishes 1st through 8th in any paid entry race, they add 1 to their streak. Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
After one week, prizes will be given based on the best streak that each chicken achieved throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Streak 4+</b> : Entry into a draw for Chicken and Land NFTs
<b>Streak 7+</b> : Common Clothing Item
<b>Streak 10+</b> : Streaky Bacon Tie NFT
<b>Streak 12+</b> : 50% of the Prize Fund (between all achievers)</div>
<i>Prize Fund = 5% of Entry Fees from all races that start during the tournament.</i>\n
But that isn't all. After the tournament, each chicken with the highest active streak shall earn a Share of 50% of the Prize Fund between them.
Happy streaking everyone!\n
<img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/streakybacon.png" width="200px" height="200px" />
      `,
    }, {
      url: 'oktoberbest',
      description: `Guten tag meine liblingsmenschen! Von ${moment.utc(isProduction ? '2022-09-24' : '2022-09-20').startOf('day').format('HH:mm')} UTC Samstag ${moment.utc(isProduction ? '2022-09-24' : '2022-09-20').startOf('day').format('Do MMMM')} bis ${moment.utc(isProduction ? '2022-10-07' : '2022-10-02').endOf('day').format('HH:mm')} UTC Freitag ${moment.utc(isProduction ? '2022-10-07' : '2022-10-02').endOf('day').format('Do')} Oktober, es gibt der Oktoberbest Wettbewerb!\n
Or in English, from UTC ${moment.utc(isProduction ? '2022-09-24' : '2022-09-20').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-10-07' : '2022-10-02').endOf('day').format('HH:mm Do MMMM')}, we are running the Oktoberbest Tournament! Each time your chicken runs in a paid entry race, it'll earn points based on its finishing position.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
There are 5 leagues (separated by Pecking Orders), and your chicken will earn points within the league for whichever Pecking Order the race was in. Only the first 30 races ran by a chicken in each league are counted.\n
The 10 chickens with the most points in each league come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from every race that starts during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
In addition, each chicken that runs in at least 60 paid entry races during the tournament, shall win themselves a limited piece of Oktoberbest clothing.\n
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
  <img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/oktoberbest_drindl.png" width="200px" height="200px" />
  <img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/oktoberbest_lederhose.png" width="200px" height="200px" />
</div>
So charge your glasses and your chickens, and lets see which chicken is the Oktoberbest. Viel Glück!
      `,
    }, {
      url: 'home-run-hitters',
      description: `The bases are loaded and your chickens are up to bat. Are they on the ball, or shall it be a swing and miss in our Home Run Hitters event.\n
Each chicken that scores at least 25 Runs over the next week shall win themselves one of these limited pieces of Baseball Uniforms.
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/BaseballSets.png" alt="">
Each chicken starts on home plate. They will advance a number of Bases, based on their finishing position in any paid entry race.\n
<table>
  <thead>
    <tr>
      <th><b>Finishing Position</b></th>
      <th>1st, 2nd or 3rd</th>
      <th>4th, 5th or 6th</th>
      <th>7th, 8th or 9th</th>
      <th>10th, 11th or 12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Bases Advanced</b></td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
Once your chicken makes it round 3 Bases and back to Home, it scores 1 Run.\n
Additionally, when your chicken finishes 1st in a race, then it's a Grand Slam, and all your chickens that are currently on Base at that time, will immediately advance to Home and score a Run each.\n
Every user that gets a chicken to 25 Runs will also be entered into a draw, where we are giving away an NFT Chicken and a piece of Land with a stadium for Chicken Derby Worlds.\n
The event runs from UTC ${moment.utc(isProduction ? '2022-10-13' : '2022-10-12').startOf('day').format('HH:mm dddd Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-10-19' : '2022-10-18').endOf('day').format('HH:mm dddd Do MMMM')}.\n
So get your chickens out of the dugout and onto the plate. The pitcher is throwing a curve ball and you need to hit it out of the park. Insert another baseball metaphor here. Happy Racing!`,
    }, {
      url: 'halloween-hunt',
      description: `Sharpen your machetes and blunten your anvils, from UTC ${moment.utc(isProduction ? '2022-10-22' : '2022-10-20').startOf('day').format('HH:mm dddd Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-11-04' : '2022-11-02').endOf('day').format('HH:mm dddd Do MMMM')}, only the most violent of chickens will win, in the Halloween Hunt.\n
Some new races have crept into the game, and these are limited to only chickens with an offensive talent:
Anvil, CK-47, Machete, Teleport, Blue Egg, Helicopter, Cold Snap, Devolution and Black Hole.\n
There are 5 leagues (separated by Pecking Orders), and your chicken will earn points every time they finish a Halloween Hunt race, within the league for whichever Pecking Order the race was in. Only the first 25 Halloween Hunt races ran by a chicken in each league are counted.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>13</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
The 10 chickens with the most points in each league come the end of the hunt, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Halloween Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Halloween Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Halloween Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races (not just Halloween Hunt races) that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
In addition, each chicken that runs in at least 40 Halloween Hunt races during the tournament, shall win themselves a limited piece of Halloween clothing.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/HalloweenOutfits.png" alt="">
Brace yourselves and guard your chickens, the Halloween Hunt is on.
      `,
    }, {
      url: 'cut-the-mustard',
      description: `Tally-ho gentlechickens, the chase is a foot and the foot is fast. Those blasted English Mustard chickens have flown the coop, and we must flush them out.
Each English Mustard chicken that your chicken beats in a paid entry race during this event shall score your chicken 1 point. Get to 40 points and you'll earn yourself one of these fine items of attire.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/CutTheMustardItems.png" alt="">
Anyone who gets a chicken to 40 points will also be entered into a prize draw for a piece of Land in Chicken Derby Worlds, and for this 95% Perfection, Cold Snap Dorking.
<img style="max-width:300px; max-height:300px; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/chickens/chkn21892.png" alt="">
For those who own English Mustard chickens, you can also win a share of the Prize Fund, which is made of 5% of all entry fees collected during the event. Each time you race an English Mustard chicken in a paid entry race, you'll get 1 ticket for a prize draw. There will be 5 prize draws, 1 per pecking order. So if you race your chicken 10 times in A and 20 times in B, you'll have 10 tickets for the A draw and 20 tickets for the B draw. The winner of each of the prize draws shall get themselves 20% of the Prize Fund.\n
The event runs from UTC ${moment.utc(isProduction ? '2022-11-09' : '2022-11-03').startOf('day').format('HH:mm dddd Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-11-15' : '2022-11-09').endOf('day').format('HH:mm dddd Do MMMM')}.
The prize draw will be done live via a livestream shortly afterwards
      `,
    }, {
      url: 'thanksgiving-double-helpings',
      description: `It is time to feast on potatoes, yams, cranbury sauce, turk…. ham and all the other good stuff. Once your belly is fully though, their is always space for another helping.\n
From ${moment.utc(isProduction ? '2022-11-19' : '2022-11-15').startOf('day').format('HH:mm dddd Do MMMM')} to ${moment.utc(isProduction ? '2022-12-02' : '2022-11-28').endOf('day').format('HH:mm dddd Do MMMM')}, all the chickens will be racing in Thanksgiving tournament for points. There are 5 leagues (separated by Pecking Orders), and your chicken will earn points when they race, within the league for whichever Pecking Order the race was in. Only the first 30 races ran by a chicken in each league are counted.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
Each day a different race trait will be revealed and races with that trait that start on that day will reward double points. Each terrain and distance will appear once during the tournament. On the final day, all races with an Entry Fee of at least $1.00 will reward double points.\n
The 10 chickens with the most points in each league at the end of the tournament will win the following.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Thanksgiving Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
There are also prizes for running your chicken frequently during the event. If you race your chicken at least 60 times during the tournament, you'll get one of these limited wearables.\n
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
  <img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/FemalePilgrim.png" width="200px" height="200px" />
  <img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/MalePilgrim.png" width="200px" height="200px" />
</div>
Fill your stomach with a double helping of points in our Thanksgiving tournament.
      `,
    }, {
      url: 'streaking-chickens-2',
      description: `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens in the Streaking Chickens 2 event.\n
From UTC ${moment.utc(isProduction ? '2022-12-06' : '2022-12-05').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-12-12' : '2022-12-11').endOf('day').format('HH:mm Do MMMM')}, , each time your chicken finishes 1st through 8th in any paid entry race, they add 1 to their streak. Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
Prizes will be be given based on the <span style="text-decoration: underline;">Best Streak</span> that each chicken achieves throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Streak 6+</b> : Entry into a draw for 1 of 3 Land
<b>Streak 10+</b> : Limited Streaky Bacon Hat
<b>Streak 13+</b> : Limited Land Decoration
<b>Streak 15+</b> : Mystery Prize</div>
<img src="https://d27f7k2pulu3i4.cloudfront.net/clothings/streaking-chickens/head_streaky_bacon_hat.png" width="200px" height="200px" />
\nAfter the event, the chicken with the <span style="text-decoration: underline;">Highest Current Streak</span> shall win this <a href="https://www.chickenderby.com/chicken-detail/33148/data" target="_blank">100% Sultan</a>. If multiple chickens tie for highest active streak, one will be chosen at random, with all others winning the mystery prize.\n
Happy Streaking 🏁`,
    }, {
      url: 'christmas-cracker',
      description: `Chicken time, mistletoe and wine. Chickens racing to be first over the line.\n
From UTC ${moment.utc(isProduction ? '2022-12-20' : '2022-12-08').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2023-01-02' : '2022-12-21').endOf('day').format('HH:mm Do MMMM')}, we are running the Christmas Cracker Tournament! Each time your chicken runs in a paid entry race, it'll earn points based on its finishing position.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
There are 5 leagues separated by Pecking Order. Only the first 30 races ran by a chicken in each league are counted.\n
The 10 chickens with the most points in each league come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Mystery Wearable, Complete Santa Wearable Set, 5 x Fusion Serum, CDW Statue and CDW Land.
<b>2nd</b> - Mystery Wearable, Complete Santa Wearable Set, Fusion Serum and CDW Statue.
<b>3rd</b> - Mystery Wearable, Santa Wearable, Fusion Serum and CDW Statue.
<b>4th to 10th</b> - Mystery Wearable, Santa Wearable and Fusion Serum.</div>
Bonus presents are also given to the chickens who race the most during the tournament.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>50 Races</b> - Santa Wearable
<b>90 Races</b> - Mystery Statue
<b>120 Races</b> - Fusion Serum</div>
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
  <img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/SantaOutfit.png" width="200px" height="200px" />
</div>
Merry chickmas to all, and to all a good flight 🎄`,
    }, {
      url: 'clans-of-hogmanay',
      description: `Should auld chickens be forgot
and never brought to race?
Should auld chickens be forgot
and the races of auld lang syne?\n
Nay! Ye chooks need t' race t'gether fur a chance t'win in da Clans ov Hogmanay eevunt!\n
You have 1 week to earn 50 races with your chickens. For each chicken you get to 50 races, you'll win a piece of this fine highland wear.\n
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/ClansOfHogmanay.png" alt="">
Get a chicken to 90 races, and you'll also win a limited Land Statue.\n
Get a chicken to 120 races, and you'll earn a Fusion Serum too.\n
Your chicken will get +1 race for each paid entry race that it starts in during the event. Enter 2 chickens into the same race, and if 1 of them podiums, both chickens will earn +2 races instead. If both podium, they'll both earn +4 races instead. So racing your chickens together will help you win faster.\n
Ye 'ave seven days, from Midnigh' on Friday 6th January till Mudnight on Friday 13th January, Scotland time.\n
So get yer chooks oot an racin t'gether, t' win in da Cluns ov -ogmanay!
      `,
    }];

    for (const tournament of tournaments) {
      const { url, description } = tournament;

      await queryInterface.bulkUpdate('tournaments', {
        description,
      }, {
        url,
      });
    }
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const tournaments = [{
      url: 'streaking-chickens',
      description: `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens in the Streaking Chickens tournament.\n
This week (UTC ${moment.utc(isProduction ? '2022-09-13' : '2022-09-09').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-09-19' : '2022-09-15').endOf('day').format('HH:mm Do MMMM')}) each time your chicken finishes 1st through 8th in any paid entry race, they add 1 to their streak. Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
After one week, prizes will be given based on the best streak that each chicken achieved throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Streak 4+</b> : Entry into a draw for Chicken and Land NFTs
<b>Streak 7+</b> : Common Clothing Item
<b>Streak 10+</b> : Streaky Bacon Tie NFT
<b>Streak 12+</b> : 50% of the Prize Fund (between all achievers)</div>
<i>Prize Fund = 5% of Entry Fees from all races that start during the tournament.</i>\n
But that isn't all. After the tournament, each chicken with the highest active streak shall earn a Share of 50% of the Prize Fund between them.
Happy streaking everyone!\n
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2Fstreakybacon.png?alt=media&token=b1756800-e548-430f-afa4-92a42a750d9d" width="200px" height="200px" />
      `,
    }, {
      url: 'oktoberbest',
      description: `Guten tag meine liblingsmenschen! Von ${moment.utc(isProduction ? '2022-09-24' : '2022-09-20').startOf('day').format('HH:mm')} UTC Samstag ${moment.utc(isProduction ? '2022-09-24' : '2022-09-20').startOf('day').format('Do MMMM')} bis ${moment.utc(isProduction ? '2022-10-07' : '2022-10-02').endOf('day').format('HH:mm')} UTC Freitag ${moment.utc(isProduction ? '2022-10-07' : '2022-10-02').endOf('day').format('Do')} Oktober, es gibt der Oktoberbest Wettbewerb!\n
Or in English, from UTC ${moment.utc(isProduction ? '2022-09-24' : '2022-09-20').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-10-07' : '2022-10-02').endOf('day').format('HH:mm Do MMMM')}, we are running the Oktoberbest Tournament! Each time your chicken runs in a paid entry race, it'll earn points based on its finishing position.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
There are 5 leagues (separated by Pecking Orders), and your chicken will earn points within the league for whichever Pecking Order the race was in. Only the first 30 races ran by a chicken in each league are counted.\n
The 10 chickens with the most points in each league come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from every race that starts during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
In addition, each chicken that runs in at least 60 paid entry races during the tournament, shall win themselves a limited piece of Oktoberbest clothing.\n
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
  <img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2Foktoberbest_drindl.png?alt=media&token=548d2add-2af4-4a33-a087-76d1420d0957" width="200px" height="200px" />
  <img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2Foktoberbest_lederhose.png?alt=media&token=4c6dbfb5-48de-46f9-992b-cd62814fcd9a" width="200px" height="200px" />
</div>
So charge your glasses and your chickens, and lets see which chicken is the Oktoberbest. Viel Glück!
      `,
    }, {
      url: 'home-run-hitters',
      description: `The bases are loaded and your chickens are up to bat. Are they on the ball, or shall it be a swing and miss in our Home Run Hitters event.\n
Each chicken that scores at least 25 Runs over the next week shall win themselves one of these limited pieces of Baseball Uniforms.
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FBaseballSets.png?alt=media&token=af65be93-9ce6-4981-a6d6-59207b59e6c2" alt="">
Each chicken starts on home plate. They will advance a number of Bases, based on their finishing position in any paid entry race.\n
<table>
  <thead>
    <tr>
      <th><b>Finishing Position</b></th>
      <th>1st, 2nd or 3rd</th>
      <th>4th, 5th or 6th</th>
      <th>7th, 8th or 9th</th>
      <th>10th, 11th or 12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Bases Advanced</b></td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
Once your chicken makes it round 3 Bases and back to Home, it scores 1 Run.\n
Additionally, when your chicken finishes 1st in a race, then it's a Grand Slam, and all your chickens that are currently on Base at that time, will immediately advance to Home and score a Run each.\n
Every user that gets a chicken to 25 Runs will also be entered into a draw, where we are giving away an NFT Chicken and a piece of Land with a stadium for Chicken Derby Worlds.\n
The event runs from UTC ${moment.utc(isProduction ? '2022-10-13' : '2022-10-12').startOf('day').format('HH:mm dddd Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-10-19' : '2022-10-18').endOf('day').format('HH:mm dddd Do MMMM')}.\n
So get your chickens out of the dugout and onto the plate. The pitcher is throwing a curve ball and you need to hit it out of the park. Insert another baseball metaphor here. Happy Racing!`,
    }, {
      url: 'halloween-hunt',
      description: `Sharpen your machetes and blunten your anvils, from UTC ${moment.utc(isProduction ? '2022-10-22' : '2022-10-20').startOf('day').format('HH:mm dddd Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-11-04' : '2022-11-02').endOf('day').format('HH:mm dddd Do MMMM')}, only the most violent of chickens will win, in the Halloween Hunt.\n
Some new races have crept into the game, and these are limited to only chickens with an offensive talent:
Anvil, CK-47, Machete, Teleport, Blue Egg, Helicopter, Cold Snap, Devolution and Black Hole.\n
There are 5 leagues (separated by Pecking Orders), and your chicken will earn points every time they finish a Halloween Hunt race, within the league for whichever Pecking Order the race was in. Only the first 25 Halloween Hunt races ran by a chicken in each league are counted.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>13</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
The 10 chickens with the most points in each league come the end of the hunt, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Halloween Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Halloween Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Halloween Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races (not just Halloween Hunt races) that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
In addition, each chicken that runs in at least 40 Halloween Hunt races during the tournament, shall win themselves a limited piece of Halloween clothing.\n
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FHalloweenOutfits.png?alt=media&token=2490347a-bfa9-43f7-8161-8246789a2fab" alt="">
Brace yourselves and guard your chickens, the Halloween Hunt is on.
      `,
    }, {
      url: 'cut-the-mustard',
      description: `Tally-ho gentlechickens, the chase is a foot and the foot is fast. Those blasted English Mustard chickens have flown the coop, and we must flush them out.
Each English Mustard chicken that your chicken beats in a paid entry race during this event shall score your chicken 1 point. Get to 40 points and you'll earn yourself one of these fine items of attire.\n
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FCutTheMustardItems.png?alt=media&token=efc90c9a-3a43-4a8c-8367-3e5a67fa6d8c" alt="">
Anyone who gets a chicken to 40 points will also be entered into a prize draw for a piece of Land in Chicken Derby Worlds, and for this 95% Perfection, Cold Snap Dorking.
<img style="max-width:300px; max-height:300px; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/V2%2Fchkn21892.png?alt=media" alt="">
For those who own English Mustard chickens, you can also win a share of the Prize Fund, which is made of 5% of all entry fees collected during the event. Each time you race an English Mustard chicken in a paid entry race, you'll get 1 ticket for a prize draw. There will be 5 prize draws, 1 per pecking order. So if you race your chicken 10 times in A and 20 times in B, you'll have 10 tickets for the A draw and 20 tickets for the B draw. The winner of each of the prize draws shall get themselves 20% of the Prize Fund.\n
The event runs from UTC ${moment.utc(isProduction ? '2022-11-09' : '2022-11-03').startOf('day').format('HH:mm dddd Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-11-15' : '2022-11-09').endOf('day').format('HH:mm dddd Do MMMM')}.
The prize draw will be done live via a livestream shortly afterwards
      `,
    }, {
      url: 'thanksgiving-double-helpings',
      description: `It is time to feast on potatoes, yams, cranbury sauce, turk…. ham and all the other good stuff. Once your belly is fully though, their is always space for another helping.\n
From ${moment.utc(isProduction ? '2022-11-19' : '2022-11-15').startOf('day').format('HH:mm dddd Do MMMM')} to ${moment.utc(isProduction ? '2022-12-02' : '2022-11-28').endOf('day').format('HH:mm dddd Do MMMM')}, all the chickens will be racing in Thanksgiving tournament for points. There are 5 leagues (separated by Pecking Orders), and your chicken will earn points when they race, within the league for whichever Pecking Order the race was in. Only the first 30 races ran by a chicken in each league are counted.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
Each day a different race trait will be revealed and races with that trait that start on that day will reward double points. Each terrain and distance will appear once during the tournament. On the final day, all races with an Entry Fee of at least $1.00 will reward double points.\n
The 10 chickens with the most points in each league at the end of the tournament will win the following.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Share of Tournament Fund, Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>2nd</b> - Land NFT, Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>3rd</b> - Limited Thanksgiving Clothing NFT, CDW Statue NFT
<b>4th to 10th</b> - Limited Thanksgiving Clothing NFT</div>
The Tournament Fund is made from 5% of all entry fees from all races that start during the tournament. The share received varies depending on the league.\n
<table>
<thead>
    <tr>
      <th><b>Pecking Order</b></th>
      <th>S</th>
      <th>A</th>
      <th>B</th>
      <th>C</th>
      <th>D</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Share</b></td>
      <td>30%</td>
      <td>25%</td>
      <td>20%</td>
      <td>15%</td>
      <td>10%</td>
    </tr>
  </tbody>
</table>
There are also prizes for running your chicken frequently during the event. If you race your chicken at least 60 times during the tournament, you'll get one of these limited wearables.\n
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
  <img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FFemalePilgrim.png?alt=media&token=526521d5-d4d2-4291-abba-9fefea834696" width="200px" height="200px" />
  <img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FMalePilgrim.png?alt=media&token=772f0b6c-f4e8-4416-ab56-fdb6fb0d2fd7" width="200px" height="200px" />
</div>
Fill your stomach with a double helping of points in our Thanksgiving tournament.
      `,
    }, {
      url: 'streaking-chickens-2',
      description: `Can your chicken hold on to a winning streak? In this challenge you want to get the best winning streak you can with your chickens in the Streaking Chickens 2 event.\n
From UTC ${moment.utc(isProduction ? '2022-12-06' : '2022-12-05').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2022-12-12' : '2022-12-11').endOf('day').format('HH:mm Do MMMM')}, , each time your chicken finishes 1st through 8th in any paid entry race, they add 1 to their streak. Finish 9th through 12th in any paid entry race, and the streak is reset to 0.\n
Prizes will be be given based on the <span style="text-decoration: underline;">Best Streak</span> that each chicken achieves throughout the event.\n
<div style="text-align:left;width:fit-content;margin:auto"><u>Best Streak prizes</u>
<b>Streak 6+</b> : Entry into a draw for 1 of 3 Land
<b>Streak 10+</b> : Limited Streaky Bacon Hat
<b>Streak 13+</b> : Limited Land Decoration
<b>Streak 15+</b> : Mystery Prize</div>
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/clothings%2Fstreaking-chickens%2Fclothing_head_streakyBaconHat.png?alt=media&token=60c1135d-8f5a-4e3f-9b9e-d9c4b845b943" width="200px" height="200px" />
\nAfter the event, the chicken with the <span style="text-decoration: underline;">Highest Current Streak</span> shall win this <a href="https://www.chickenderby.com/chicken-detail/33148/data" target="_blank">100% Sultan</a>. If multiple chickens tie for highest active streak, one will be chosen at random, with all others winning the mystery prize.`,
    }, {
      url: 'christmas-cracker',
      description: `Chicken time, mistletoe and wine. Chickens racing to be first over the line.\n
From UTC ${moment.utc(isProduction ? '2022-12-20' : '2022-12-08').startOf('day').format('HH:mm Do MMMM')} to UTC ${moment.utc(isProduction ? '2023-01-02' : '2022-12-21').endOf('day').format('HH:mm Do MMMM')}, we are running the Christmas Cracker Tournament! Each time your chicken runs in a paid entry race, it'll earn points based on its finishing position.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th</th>
      <th>5th</th>
      <th>6th</th>
      <th>7th</th>
      <th>8th</th>
      <th>9th</th>
      <th>10th</th>
      <th>11th</th>
      <th>12th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Pts</b></td>
      <td>25</td>
      <td>20</td>
      <td>15</td>
      <td>12</td>
      <td>10</td>
      <td>8</td>
      <td>6</td>
      <td>5</td>
      <td>4</td>
      <td>3</td>
      <td>2</td>
      <td>1</td>
    </tr>
  </tbody>
</table>
There are 5 leagues separated by Pecking Order. Only the first 30 races ran by a chicken in each league are counted.\n
The 10 chickens with the most points in each league come the end of the tournament, win!\n
<div style="text-align:left;width:fit-content;margin:auto"><b>1st</b> - Mystery Wearable, Complete Santa Wearable Set, 5 x Fusion Serum, CDW Statue and CDW Land.
<b>2nd</b> - Mystery Wearable, Complete Santa Wearable Set, Fusion Serum and CDW Statue.
<b>3rd</b> - Mystery Wearable, Santa Wearable, Fusion Serum and CDW Statue.
<b>4th to 10th</b> - Mystery Wearable, Santa Wearable and Fusion Serum.</div>
Bonus presents are also given to the chickens who race the most during the tournament.\n
<div style="text-align:left;width:fit-content;margin:auto"><b>50 Races</b> - Santa Wearable
<b>90 Races</b> - Mystery Statue
<b>120 Races</b> - Fusion Serum</div>
<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;">
<img src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FSantaOutfit.png?alt=media&token=c76985ed-783d-4689-b393-d19a13e441ba" width="200px" height="200px" />
</div>
Merry chickmas to all, and to all a good flight 🎄`,
    }, {
      url: 'clans-of-hogmanay',
      description: `Should auld chickens be forgot
and never brought to race?
Should auld chickens be forgot
and the races of auld lang syne?\n
Nay! Ye chooks need t' race t'gether fur a chance t'win in da Clans ov Hogmanay eevunt!\n
You have 1 week to earn 50 races with your chickens. For each chicken you get to 50 races, you'll win a piece of this fine highland wear.\n
<img style="width:100%; padding:20px;" src="https://firebasestorage.googleapis.com/v0/b/chicken-derby.appspot.com/o/prizes%2FClansOfHogmanay.png?alt=media&token=5f8adedb-4a75-496c-9901-5d5b6977c77d" alt="">
Get a chicken to 90 races, and you'll also win a limited Land Statue.\n
Get a chicken to 120 races, and you'll earn a Fusion Serum too.\n
Your chicken will get +1 race for each paid entry race that it starts in during the event. Enter 2 chickens into the same race, and if 1 of them podiums, both chickens will earn +2 races instead. If both podium, they'll both earn +4 races instead. So racing your chickens together will help you win faster.\n
Ye 'ave seven days, from Midnigh' on Friday 6th January till Mudnight on Friday 13th January, Scotland time.\n
So get yer chooks oot an racin t'gether, t' win in da Cluns ov -ogmanay!
      `,
    }];

    for (const tournament of tournaments) {
      const { url, description } = tournament;

      await queryInterface.bulkUpdate('tournaments', {
        description,
      }, {
        url,
      });
    }
  },
};
