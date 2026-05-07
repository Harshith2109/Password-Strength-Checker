import math
import re

class PasswordAnalyzer:
    @staticmethod
    def calculate_entropy(password):
        if not password:
            return 0
        
        charset_size = 0
        if re.search(r'[a-z]', password): charset_size += 26
        if re.search(r'[A-Z]', password): charset_size += 26
        if re.search(r'[0-9]', password): charset_size += 10
        if re.search(r'[^a-zA-Z0-9]', password): charset_size += 33 # Approximate number of common symbols
        
        if charset_size == 0:
            return 0
            
        entropy = len(password) * math.log2(charset_size)
        return round(entropy, 2)

    @staticmethod
    def generate_strong_password(length=16):
        import secrets
        import string
        
        alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
        while True:
            password = ''.join(secrets.choice(alphabet) for _ in range(length))
            # Ensure it meets criteria
            if (any(c.islower() for c in password)
                and any(c.isupper() for c in password)
                and any(c.isdigit() for c in password)
                and any(c in "!@#$%^&*" for c in password)):
                return password

    @staticmethod
    def get_strength_and_suggestions(password):
        score = 0
        suggestions = []
        
        # Length check
        if len(password) >= 12:
            score += 2
        elif len(password) >= 8:
            score += 1
        else:
            suggestions.append("Make the password at least 12 characters long.")
            
        # Character variety checks
        if re.search(r'[a-z]', password) and re.search(r'[A-Z]', password):
            score += 1
        else:
            suggestions.append("Use a mix of uppercase and lowercase letters.")
            
        if re.search(r'[0-9]', password):
            score += 1
        else:
            suggestions.append("Include at least one number.")
            
        if re.search(r'[^a-zA-Z0-9]', password):
            score += 1
        else:
            suggestions.append("Add special characters (e.g., !, @, #, $).")
            
        # Basic weak pattern detection
        common_patterns = ['123', 'qwerty', 'password', 'admin', 'welcome']
        if any(pattern in password.lower() for pattern in common_patterns):
            score = max(0, score - 2)
            suggestions.append("Avoid common patterns like '123' or 'password'.")

        # Determine strength label
        if score >= 5:
            strength = "Very Strong"
            color = "#00ff88"
        elif score >= 4:
            strength = "Strong"
            color = "#00d4ff"
        elif score >= 3:
            strength = "Medium"
            color = "#ffcc00"
        elif score >= 1:
            strength = "Weak"
            color = "#ff4d4d"
        else:
            strength = "Very Weak"
            color = "#ff0000"
            
        return {
            "score": score,
            "strength": strength,
            "color": color,
            "suggestions": suggestions,
            "entropy": PasswordAnalyzer.calculate_entropy(password),
            "suggested_password": PasswordAnalyzer.generate_strong_password() if score < 4 else None
        }

