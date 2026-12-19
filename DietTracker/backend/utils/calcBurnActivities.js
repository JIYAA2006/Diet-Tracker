const activities = require("./calorieActivities");

function calculateBurnActivities(calories) {
  return activities.map(activity => {
    const minutes = Math.ceil(calories / activity.burnPerMinute);

    return {
      activity: activity.name,
      minutes
    };
  });
}

module.exports = calculateBurnActivities;