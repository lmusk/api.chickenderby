/* eslint-disable max-len */
const tournamentURL = 'flocks-cheerleader-charge';

module.exports = {
  // eslint-disable-next-line no-unused-vars
  async up(queryInterface, Sequelize) {
    const description = `Give me an F. Give me an L. Give me an O. Give me a C. Give me a K, E, R, S. Goooooo Flockers!!!\n
Time to get your head in the game as every player has been sorted into one of four Flocks. There are the fortunate Lucky Cluckers, the elite Eggomaniacs, the brash Bawkers and the swift Clickity Chicks.\n
<%= group %>\n
From <%= startAt %> to <%= endAt %>, you will earn points when you race. Your best 200 races during the tournament will count towards your Flock’s score.\n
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
Points are not per chicken, but are per player.\n
<b>Individual Prizes</b>
The highest ranking player in each Flock will win 5 Fusion Serum each.\n
For every 300 points a player scores during the tournament, they will win their Flock’s Cheerleader Ribbon. For every 500 points you score, you get your Flock’s Cheerleader Outfit.
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/CheerleaderSets.png" alt="">
<b>Winning Flock Prizes</b>
At the end of the tournament, the Flock with the highest score wins.\n
Each player in the winning Flock that ran at least one race, shall win a Limited Land Decoration and be entered into a raffle to win:
<div style="text-align:left;width:fit-content;margin:auto">
<b>- A Chicken</b>
<b>- 2 x CDW Land</b>
<b>- 5 Fusion Serum</b>
<b>- 0.1 WETH</b>
</div>
The Top 10 highest ranking players in the winning Flock, will also win the following WETH.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th to 10th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Prize</b></td>
      <td>0.3 WETH</td>
      <td>0.2 WETH</td>
      <td>0.1 WETH</td>
      <td>0.05 WETH</td>
    </tr>
  </tbody>
</table>\n
<b>5000 Points Bonus</b>
Should any chicken have the right spirit and earn the maximum 5000 Points possible, they will win this Limited Pom Pom Medal.\n
<img src="https://d27f7k2pulu3i4.cloudfront.net/prizes/neck_cheerleaderchargemedak.png" width="200px" height="200px" />\n
Good luck to each flock and happy racing 🏁`;

    return queryInterface.bulkUpdate('tournaments', { description  }, { url: tournamentURL });
  },

  // eslint-disable-next-line no-unused-vars
  async down(queryInterface, Sequelize) {
    const description = `Give me an F. Give me an L. Give me an O. Give me a C. Give me a K, E, R, S. Goooooo Flockers!!!\n
Time to get your head in the game as every player has been sorted into one of four Flocks. There are the fortunate Lucky Cluckers, the elite Eggomaniacs, the brash Bawkers and the swift Clickity Chicks.\n
<%= group %>\n
From <%= startAt %> to <%= endAt %>, you will earn points when you race. Your best 200 races during the tournament will count towards your Flock’s score.\n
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
Points are not per chicken, but are per player.\n
<b>Individual Prizes</b>
The highest ranking player in each Flock will win 5 Fusion Serum each.\n
For every 300 points a player scores during the tournament, they will win their Flock’s Cheerleader Ribbon. For every 500 points you score, you get your Flock’s Cheerleader Outfit.
<img style="width:100%; padding:20px;" src="https://d27f7k2pulu3i4.cloudfront.net/prizes/CheerleaderSets.png" alt="">
<b>Winning Flock Prizes</b>
At the end of the tournament, the Flock with the highest score wins.\n
Each player in the winning Flock that ran at least one race, shall win a Limited Land Decoration and be entered into a raffle to win:
<div style="text-align:left;width:fit-content;margin:auto">
<b>- A Chicken</b>
<b>- 2 x CDW Land</b>
<b>- 5 Fusion Serum</b>
<b>- 0.1 WETH</b>
</div>
The Top 10 highest ranking players in the winning Flock, will also win the following WETH.\n
<table>
<thead>
    <tr>
      <th><b>Pos</b></th>
      <th>1st</th>
      <th>2nd</th>
      <th>3rd</th>
      <th>4th to 10th</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><b>Prize</b></td>
      <td>0.3 WETH</td>
      <td>0.2 WETH</td>
      <td>0.1 WETH</td>
      <td>0.05 WETH</td>
    </tr>
  </tbody>
</table>
Good luck to each flock and happy racing 🏁`;

    return queryInterface.bulkUpdate('tournaments', { description  }, { url: tournamentURL });
  },
};
