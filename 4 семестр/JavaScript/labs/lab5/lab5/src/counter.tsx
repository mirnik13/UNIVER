import { useState } from "react";
import Button from "./Button";
import './App.css';

export default function Counter() {
  const [count, setCount] = useState<number>(0);

  const handleIncreaseClick = () => {
    setCount(prev => prev + 1);
  };

  const handleResetClick = () => {
    setCount(0);
  };

  return (
    <div className="counter">
      <h1>Count: {count}</h1>
      <Button
        name="Increase"
        callback={handleIncreaseClick}
        disabled={count === 5}
      />
      <Button
        name="Reset"
        callback={handleResetClick}
        disabled={count === 0}
      />
    </div>
  );
}
