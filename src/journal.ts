export const entries = [
  {
    id: "rounding",
    title: "Where did the extra penny come from?",
    topic: "Data",
    study: "billing",
    paragraphs: [
      "When the total on a PDF disagrees with the screen by a cent, I start with the smallest order I can invent. Take two items priced at $0.333 each. Round each line to cents and the sum is $0.66. Add first and round once and it’s $0.67.",
      "Both calculations make sense. The question for accounting was which numbers someone should be able to add up with a pencil. For the application I worked on, those were the individual orders on the invoice.",
      "I changed the summary and PDF to add the rounded orders and used integer cents for the selected total. My favorite test here fits on a sticky note. Pick two orders where the rounding choices disagree, then compare the selection, the summary and the PDF.",
    ],
  },
  {
    id: "checkout",
    title: "The callback that kept checking in",
    topic: "React",
    study: "storefront",
    paragraphs: [
      "I expect a cart to refresh when a shopper changes the quantity. I get curious when it keeps refreshing after they’ve taken their hands off the keyboard.",
      "A checkout component registered a refetch callback in a React effect. After a library upgrade, each query returned a new function. The effect saw a changed dependency and registered it again. Registration updated shared state, which gave React another reason to render.",
      "I kept a stable reference to the latest callback and left the current checkout on screen while fresh data loaded. To check a change like this, I watch two things separately. Does registration settle down? Does the next click still use the latest cart?",
    ],
  },
  {
    id: "reviews",
    title: "Show me a failing test",
    topic: "Review",
    study: "agents",
    paragraphs: [
      "A green check next to an API change tells me the suite ran. I still want to know which test would complain if I took a field away.",
      "For a small experiment, I let an API test check an ID and gave the client a saved response with both an ID and a label. Removing the label from the API left each side happy. The first time the client saw the new response, it couldn’t format the result.",
      "Now I ask for a small demonstration in review. Break the rule on purpose, run the check, put the code back and run it again. The useful part is seeing exactly where the failure shows up. You can try it with the coffee menu in the case study.",
    ],
  },
];
