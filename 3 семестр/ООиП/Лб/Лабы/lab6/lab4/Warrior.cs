using System;


public partial class Warrior : CharacterBase, ICloneable
{
    
    public override string Name => "Warrior";

    
    public override int Health => 10;

    
    public override bool DoClone()
    {
        return true; 
    }
}
