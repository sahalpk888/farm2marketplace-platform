import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestRegressor
import pickle

# Load data
df = pd.read_csv("data.csv")

# Encode text
product_encoder = LabelEncoder()
###location_encoder = LabelEncoder()

df["product"] = product_encoder.fit_transform(df["product"])     ##convert to product values to numbers
##df["location"] = location_encoder.fit_transform(df["location"])

# Features
X = df[["product", "month"]]

# Target
y = df["rate"]

# Train model
model = RandomForestRegressor()
model.fit(X, y)

# Save model
pickle.dump(model, open("model.pkl", "wb"))    ## pcikle is used to save 
pickle.dump(product_encoder, open("product_encoder.pkl", "wb"))
###pickle.dump(location_encoder, open("location_encoder.pkl", "wb"))

print("Model trained successfully")