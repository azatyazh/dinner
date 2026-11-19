document.addEventListener("DOMContentLoaded", () => {
//log in page
  const loginForm = document.getElementById("login-form");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault(); // prevent page refresh

      const user = document
        .getElementById("username")
        .value.trim()
        .toLowerCase();
      const errorMsg = document.getElementById("error-msg");

      if (user === "") {
        errorMsg.classList.remove("hidden");
        return;
      }

      // need for this to save the user to sessionStorage so the app page knows who they are
      sessionStorage.setItem("currentUser", user);

      // go back to to the main app page
      window.location.href = "app.html";
    });
  }

// main html logic
  const welcomeMsg = document.getElementById("welcome-msg");

  // checking if we are on the app page by looking for the welcome message
  if (welcomeMsg) {
    // retrieve the user from sessionStorage
    const user = sessionStorage.getItem("currentUser");

    // set up the view based on the user
    if (user === "admin") {
      document.body.className = "admin-view";
      welcomeMsg.innerText = "Welcome, Admin";
    } else {
      document.body.className = "user-view";
      const displayName = user.charAt(0).toUpperCase() + user.slice(1);
      welcomeMsg.innerText = `Welcome, ${displayName}`;
    }

    // loging out 
    document.getElementById("logout-btn").addEventListener("click", () => {
      sessionStorage.removeItem("currentUser"); // clear the session
      window.location.href = "login.html"; // send back to login
    });

    //meal planning interaction (work on this)
    const daySlots = document.querySelectorAll(".day-slot");

    daySlots.forEach((slot) => {
      slot.addEventListener("click", () => {
        const currentMeal = slot.innerText;

        if (document.body.classList.contains("admin-view")) {
          const newMeal = prompt(
            "What is being cooked?",
            currentMeal === "+" ? "" : currentMeal,
          );
          if (newMeal && newMeal.trim() !== "") {
            slot.innerText = newMeal;
          }
        } else if (document.body.classList.contains("user-view")) {
          const request = prompt(`Request a meal for ${slot.dataset.day}?`);
          if (request && request.trim() !== "") {
            slot.innerText = request;
          }
        }
      });
    });

    // only for admin so me, adding new recipe
    const addRecipeBtn = document.getElementById("add-recipe-btn");
    const recipeCardsContainer = document.querySelector(".recipe-cards");

    if (addRecipeBtn) {
      addRecipeBtn.addEventListener("click", () => {
        const recipeName = prompt("Enter the name of the new recipe:");
        if (recipeName && recipeName.trim() !== "") {
          const newCard = document.createElement("div");
          newCard.classList.add("recipe-card");
          newCard.innerHTML = `
                        <div class="image-placeholder" style="background-color: #a1a1aa;"></div>
                        <p>${recipeName}</p>
                    `; //fix this
          recipeCardsContainer.appendChild(newCard);
        }
      });
    }
  }
});
