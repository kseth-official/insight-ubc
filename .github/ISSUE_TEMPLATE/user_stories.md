## Frontend Selection
In two to three sentences, give a description on the frontend you are to build. Is it going to be a Web frontend? A Discord bot? What external packages, libraries, or frameworks would you need?

We will be building a Web frontend using HTML/CSS/Javascript and the React.js frontend framework. It will allow the user
to view the currently added datasets, add a new dataset, remove a dataset, and query existing datasets on the website directly.


## User Stories + DoDs  
Make sure to follow the *Role, Goal, Benefit* framework for the user stories and the *Given/When/Then* framework for the Definitions of Done! For the DoDs, think about both success and failure scenarios. You can also refer to the examples DoDs in [C3 spec](https://sites.google.com/view/ubc-cpsc310-22w2/project/checkpoint-3).

### User Story 1

As an InsightUBC website user, I want to be able to view all the datasets in InsightUBC, so I can know if any datasets already exist in InsightUBC to choose my following action accordingly.

#### Definitions of Done(s)

Scenario 1: Datasets Exist
Given: The user attempts to load the InsightUBC web page on a web browser
When: The user finally loads into the web page
Then: The home page should be populated with a vertical scroll box with the IDs of the currently added datasets in InsightUBC on separate lines.

Scenario 2: No Datasets Exist
Given: The user attempts to load the InsightUBC web page on a web browser
When: The user finally loads into the web page
Then: The home page should be populated with a vertical scroll box with a red text stating "No Datasets Added" in InsightUBC.

### User Story 2

As an InsightUBC website user, I want to be able to query the datasets in InsightUBC so that I can view the information I want about historical course section and room location data at UBC.

#### Definitions of Done(s)

Scenario 1: Valid Query
Given: The user is on the page with the Query Box on the InsightUBC website
When: The user enters a valid query into the Query Box and presses the "Run Query" button
Then: The InsightUBC website displays the query's results in a scroll box on the same page as the Query Box

Scenario 2: Invalid Query
Given: The user is on the page with the Query Box on the InsightUBC website
When: The user enters an invalid query into the Query Box and presses the "Run Query" button
Then: The InsightUBC website displays a red error message inside the Query Box describing why the query was invalid

### Others

You may provide any additional user stories + DoDs in this section for general TA feedback.

But these will not be graded.

// None for now
