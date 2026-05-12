class DecisionService:
    @staticmethod
    def generate_suggestion(current_level, predicted_level):
        """
        Generates an actionable suggestion based on current and predicted traffic levels.
        """
        if not current_level or not predicted_level:
            return "Insufficient data to provide a suggestion."

        current = current_level.lower()
        predicted = predicted_level.lower()

        if current == "high" and predicted == "high":
            return "Avoid this route. Severe congestion expected."
        elif current == "high" and predicted == "low":
            return "Wait, traffic will clear soon."
        elif current == "high" and predicted == "medium":
            return "Heavy traffic now, but it's starting to ease up."
        elif current == "medium" and predicted == "high":
            return "Congestion expected, consider alternate routes."
        elif current == "medium" and predicted == "medium":
            return "Expect normal, steady traffic conditions."
        elif current == "medium" and predicted == "low":
            return "Traffic is moderate and clearing up."
        elif current == "low":
            return "Safe route, clear to proceed."
        else:
            return "Proceed with standard caution."
