# Assignment WT - Web for Data Science

## Project Name

Frontend for SteamDB GraphQL API

## Objective

A data visualization dashboard for Steam games. It displays the most popular games ranked by positive reviews, filterable by genre, giving users an overview of how big player bases are across genres, and their reviews of said games.

## Deployed Application

https://cu3063.camp.lnu.se/

## Requirements

See [all requirements in Issues](../../issues/). Close issues as you implement them. Create additional issues for any custom functionality.

### Functional Requirements

| Requirement                                                                        | Issue                  | Status |
| ---------------------------------------------------------------------------------- | ---------------------- | ------ |
| API Integration — the app consumes your WT1 API                                    | [#14](../../issues/14) | ✅     |
| OAuth Authentication — users log in via OAuth 2.0                                  | [#15](../../issues/15) | ✅     |
| Interactive data visualization with aggregation/adaptation for 10 000+ data points | [#11](../../issues/11) | ✅     |
| Efficient loading — pagination, lazy loading, loading indicators                   | [#13](../../issues/13) | ✅     |

### Non-Functional Requirements

| Requirement                                   | Issue                | Status |
| --------------------------------------------- | -------------------- | ------ |
| Clear and well-structured code                | [#1](../../issues/1) | ✅     |
| Code reuse                                    | [#2](../../issues/2) | ✅     |
| Dependency management and scripts             | [#3](../../issues/3) | ✅     |
| Source code documentation                     | [#4](../../issues/4) | ✅     |
| Coding standard                               | [#5](../../issues/5) | ✅     |
| Examiner can follow the creation process      | [#6](../../issues/6) | ✅     |
| Publicly accessible over the internet         | [#7](../../issues/7) | ✅     |
| Keys and tokens handled correctly             | [#8](../../issues/8) | ✅     |
| Complete assignment report with correct links | [#9](../../issues/9) | ✅     |

### VG — AI/ML Feature (optional)

For a VG grade, integrate **one** AI/ML feature into the application. Pick one below or propose your own of similar scope. See the [VG issue](../../issues/12) for full details and acceptance criteria.

| Option                                                        | Status   |
| ------------------------------------------------------------- | -------- |
| Semantic Search — natural language queries matched by meaning | Won't do |
| Content-Based Recommendations — "items similar to this one"   | Won't do |
| Sentiment Analysis — analyze and visualize text sentiment     | Won't do |
| Text Summarization / Generation — LLM-powered summaries       | Won't do |
| Clustering & Grouping — auto-group similar items visually     | Won't do |
| RAG — natural language Q&A grounded in your dataset           | Won't do |
| Other: _describe_                                             | Won't do |

_Describe your chosen AI/ML feature and how it integrates with your application:_

## Core Technologies Used

| Layer             | Options  |
| ----------------- | -------- |
| **Visualization** | Chart.js |
| **Front-end**     | Vue      |
| **Styling**       | Sass CSS |

Vue 3 with TypeScript was chosen because I've used React and JS before, and my job demands Vue/TS skills. Chart.js was far simpler to understand than D3 and Plotly. Pinia is the default state manager at my job. So is Sass for styling.

## How to Use

1. Log in using the GitHub OAuth button on the dashboard (`https://cu3063.camp.lnu.se/dashboard`).
2. Once authenticated, a bar chart will load showing the top 10 most popular Steam games by positive ratings.
3. Use the genre filter to narrow results by genre — the chart updates automatically after you stop typing (1.2 seconds).
4. Use the Previous and Next buttons to paginate through results. Your session expires after 5 minutes and you will be prompted to log in again.

## Acknowledgements

My classmates who are always eager to help. Thanks a lot.
