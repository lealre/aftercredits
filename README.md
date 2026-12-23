# AfterCredits

This project consists of a web app to register, rate and comment on the movies/series that you and your beloveds/family/friends have seen together, based mainly on the IMDb API.

![App Image](media/app-image.png)

It's currently under development, and it lacks most of the features related to creating/editing groups/users. 

The main idea is to allow users to create groups, and within these private groups, you can register when you watched a movie and share your opinions and ratings. In the future, it will also display metrics such as which categories or years of movies you have watched the most.

This repository consists of the frontend, with the backend image being pulled from the GitHub Container Registry (`ghcr.io/lealre/aftercredits-backend-api`, built by [aftercredits-backend](https://github.com/lealre/aftercredits-backend)'s CI). This repo's CI pushes the frontend image, `ghcr.io/lealre/aftercredits-frontend` (`sha-<commit>` and `main`, linux/arm64), after the checks pass on `main`; `docker compose up -d --build frontend` still builds it from the checkout.

It uses MongoDB as the database and [Golang for the backend](https://github.com/lealre/aftercredits-backend).

