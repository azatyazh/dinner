document.addEventListener("DOMContentLoaded", () => {
  //log in page
  const loginForm = document.getElementById("login-form");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault(); // prevent page refresh

      const user = document
        .getElementById("username")
        .value.trim()
        .toLowerCase();
      const pass = document.getElementById("password").value;
      const errorMsg = document.getElementById("error-msg");

      // need for this to save the user to sessionStorage so the app page knows who they are
      try {
        // sending login info to Node.js server
        const response = await fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: user, password: pass })
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // saving the username AND the role to sessionStorage
            sessionStorage.setItem("currentUser", data.user.username);
            sessionStorage.setItem("currentRole", data.user.role);
            
            // go back to to the main app page
            window.location.href = "app.html";
        } else {
            // show error message
            errorMsg.innerText = data.message || "invalid username or password";
            errorMsg.classList.remove("hidden");
        }
      } catch (error) {
          console.error("Error:", error);
          errorMsg.innerText = "Cannot connect to server. Is it running?";
          errorMsg.classList.remove("hidden");
      }
    });
  }

  // main html logic
  const welcomeMsg = document.getElementById("welcome-msg");

  // checking if we are on the app page by looking for the welcome message
  if (welcomeMsg) {
    // retrieve the user from sessionStorage
    const user = sessionStorage.getItem("currentUser");
    const role = sessionStorage.getItem("currentRole"); // get the role

    // set up the view based on the user
    if (role === "admin") {
      document.body.className = "admin-view";
      welcomeMsg.innerText = "Welcome, Admin";
    } else {
      document.body.className = "user-view";
      const displayName = user.charAt(0).toUpperCase() + user.slice(1);
      welcomeMsg.innerText = `Welcome, ${displayName}`;
    }

    // we need to grab the container here so both loadRecipes and the form submit can use it
    const recipeCardsContainer = document.querySelector(".recipe-cards");

    // loging out
    document.getElementById("logout-btn").addEventListener("click", () => {
      sessionStorage.removeItem("currentUser"); // clear the session
      sessionStorage.removeItem("currentRole"); // clear the role
      window.location.href = "login.html"; // send back to login
    });

    //loading recipes in page laod
    async function loadRecipes() {
      try {
        const response = await fetch("http://localhost:3000/api/recipes");
        const recipes = await response.json();

        // clear out the hardcoded "soup" cards from the HTML
        recipeCardsContainer.innerHTML = "";

        // creating a card for every recipe in the database
        recipes.forEach((recipe) => {
          const newCard = document.createElement("div");
          newCard.classList.add("recipe-card");
          newCard.innerHTML = `
            <div class="image-placeholder" style="background-color: #a1a1aa;"></div>
            <p>${recipe.title}</p>
          `;
          recipeCardsContainer.appendChild(newCard);
        });
      } catch (error) {
        console.error("Error loading recipes:", error);
      }
    }

    // actually run the function when the page loads
    loadRecipes();

    //meal planning interaction
    const daySlots = document.querySelectorAll(".day-slot");

    // function to load saved meals from the database
    async function loadMealPlan() {
      try {
        const response = await fetch("http://localhost:3000/api/mealplan");
        const savedMeals = await response.json();

        // loop through the saved meals and update the corresponding slot on the screen
        savedMeals.forEach((meal) => {
          const slot = document.querySelector(
            `.day-slot[data-day="${meal.day_name}"]`,
          );
          if (slot) {
            slot.innerText = meal.meal_title;
          }
        });
      } catch (error) {
        console.error("Error loading meal plan:", error);
      }
    }

    loadMealPlan(); // run it when page loads

    // only for admin so me, adding new recipe
    const addRecipeBtn = document.getElementById("add-recipe-btn");
    const recipeModal = document.getElementById("recipe-modal");
    const cancelRecipeBtn = document.getElementById("cancel-recipe-btn");
    const newRecipeForm = document.getElementById("new-recipe-form");
    //new stuff here
    const mealModal = document.getElementById("meal-modal");
    const mealInput = document.getElementById("meal-input");
    const saveMealBtn = document.getElementById("save-meal-btn");
    const cancelMealBtn = document.getElementById("cancel-meal-btn");
    let activeDaySlot = null; //tracking days clicked

    //new logic for day slot  ( change this later )
    daySlots.forEach((slot) => {
      slot.addEventListener("click", () => {
        const currentMeal = slot.innerText;
        
        if (document.body.classList.contains("admin-view")) {
          // open the meal modal instead of the browser prompt!!!!
          activeDaySlot = slot; 
          mealInput.value = currentMeal === "+" ? "" : currentMeal; 
          mealModal.classList.remove("hidden"); 
          mealInput.focus(); 
        } else if (document.body.classList.contains("user-view")) {
          const request = prompt(`Request a meal for ${slot.dataset.day}?`);
          if (request && request.trim() !== "") {
            slot.innerText = request; // ffor now, we just update the screen for users
          }
        }
      });
    });

    // handle closing the meal modal
    cancelMealBtn.addEventListener("click", () => {
      mealModal.classList.add("hidden");
      activeDaySlot = null;
    });

    // handling saving the meal to the database
    saveMealBtn.addEventListener("click", async () => {
      const newMeal = mealInput.value;
      
      if (!activeDaySlot) return; 
      const dayName = activeDaySlot.dataset.day; // "monday"

      if (newMeal && newMeal.trim() !== "") {
        activeDaySlot.innerText = newMeal; // update screen immediately
        mealModal.classList.add("hidden"); // hide modal

        // save to database
        try {
          await fetch("http://localhost:3000/api/mealplan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ day: dayName, meal: newMeal }),
          });
        } catch (error) {
          console.error("Failed to save meal:", error);
        }
      }
      activeDaySlot = null; // reset after saving
    });




    if (addRecipeBtn) {
      //opening click
      addRecipeBtn.addEventListener("click", () => {
        recipeModal.classList.remove("hidden");
      });

      //closing
      cancelRecipeBtn.addEventListener("click", () => {
        recipeModal.classList.add("hidden");
        newRecipeForm.reset();
      });

      // handeling form submition
      newRecipeForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const title = document.getElementById("recipe-title").value;
        //important
        try {
          // sending the data to Node.js server
          const response = await fetch("http://localhost:3000/api/recipes", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ title: title }),
          });

          if (response.ok) {
            // adding the new recipe to the screen
            const newCard = document.createElement("div");
            newCard.classList.add("recipe-card");
            newCard.innerHTML = `
                        <div class="image-placeholder" style="background-color: #a1a1aa;"></div>
                        <p>${title}</p>
                    `;
            recipeCardsContainer.appendChild(newCard);

            // closing
            recipeModal.classList.add("hidden");
            newRecipeForm.reset();
          } else {
            alert("Something went wrong saving the recipe.");
          }
        } catch (error) {
          console.error("Error:", error);
          alert("Cannot connect to server. Is node server.js running?");
        }
      });
    }
  }
});